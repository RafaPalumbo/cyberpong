/* Linux x86-64. Public GTK 3, WebKitGTK 4.1 and GLib ABI declarations.
 * The native host provides only windowing, local profile backup and permission
 * for Pointer Lock. All input mapping and game rules live in the web bundle. */
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <unistd.h>
#include <sys/stat.h>
#include "platform.h"

extern const unsigned char icon_data[],icon_end[];
extern const char fixture[];
__asm__(".pushsection .rodata\n"
    "icon_data:\n.incbin \"desktop/cyber-pong-reboot.png\"\nicon_end:\n"
    "fixture:\n.incbin \"tests/desktop.js\"\n.byte 0\n.popsection\n");

#ifdef CP_IMAGE
#include "appimage.h"
#else
extern const char page[];
__asm__(".pushsection .rodata\npage:\n.incbin \"dist/CyberPong-Reboot.html\"\n.byte 0\n.popsection\n");
#endif

#define MAX_PROFILE (4*1024*1024)
static char *profile;
static int fullscreen;
static int valid_profile(const char *text){
    if(!text||strlen(text)>MAX_PROFILE)return 0;
    Handle parser=json_parser_new();
    int ok=json_parser_load_from_data(parser,text,-1,NULL);
    Handle root=ok?json_parser_get_root(parser):NULL;
    Handle obj=root&&json_node_get_node_type(root)==0?json_node_get_object(root):NULL;
    ok=obj&&json_object_has_member(obj,"v")&&json_object_get_int_member(obj,"v")==1
        &&json_object_has_member(obj,"settings")&&json_object_has_member(obj,"badges")
        &&json_object_has_member(obj,"history");
    g_object_unref(parser);return ok;
}
static int store(const char *text){
    return profile&&valid_profile(text)&&g_file_set_contents_full(profile,text,-1,1,0600,NULL);
}
// Only pass a URL-escaped string to the document, never executable save data.
static char *bootstrap(void){
    char *data=NULL,*script=NULL;
    struct stat st;
    if(profile&&!stat(profile,&st)&&S_ISREG(st.st_mode)&&st.st_size<=MAX_PROFILE&&
        g_file_get_contents(profile,&data,NULL,NULL)&&valid_profile(data)){
        char *encoded=g_uri_escape_string(data,NULL,0);
        script=g_strdup_printf("window.cpProfile=decodeURIComponent('%s');\n",encoded);
        g_free(encoded);
    }
    g_free(data);
    return script?script:g_strdup("");
}
static void toggle_display(Handle window){
    fullscreen=!fullscreen;
    if(fullscreen)gtk_window_fullscreen(window);else gtk_window_unfullscreen(window);
}
static void message(Handle manager,Handle result,Handle window){
    (void)manager;
    Handle value=webkit_javascript_result_get_js_value(result);
    if(!jsc_value_is_string(value))return;
    char *s=jsc_value_to_string(value);
    if(!strcmp(s,"fullscreen"))toggle_display(window);
    else if(!store(s))fputs("Erro ao gravar a cópia local do perfil.\n",stderr);
    g_free(s);
}
static int permission(Handle view,Handle request,Handle unused){
    (void)view;(void)unused;
    if(g_type_check_instance_is_a(request,webkit_pointer_lock_permission_request_get_type()))
        webkit_permission_request_allow(request);
    else webkit_permission_request_deny(request);
    return 1;
}
static void close_game(Handle widget,Handle unused){(void)widget;(void)unused;gtk_main_quit();}
static int png_chunk(void *data,unsigned char *dest,unsigned size){
    const unsigned char **pos=data;
    if((size_t)(icon_end-*pos)<size)return 10;
    memcpy(dest,*pos,size);*pos+=size;
    return 0;
}
static Handle app_icon(void){
    const unsigned char *pos=icon_data;
    Handle surface=cairo_image_surface_create_from_png_stream(png_chunk,&pos);
    Handle icon=cairo_surface_status(surface)?NULL:gdk_pixbuf_get_from_surface(surface,0,0,512,512);
    cairo_surface_destroy(surface);return icon;
}
// Diagnostic runs the shipping script in the same JavaScriptCore library as
// GTK. Adapt only platform services and expose two read-only observation handles.
static char *exercise(int restore){
    const char *src=strstr(page,"<script>")+8;
    const char *end=strstr(src,"</script>");
    if(!end||end-src<5||memcmp(end-5,"})();",5))return NULL;
    char *init=bootstrap();
    char *program=g_strdup_printf("%s\nconst play=platform(120,720,'both');\n%s"
        "const state=%.*s\nreturn {p,input}\n})();\nplay(state)",fixture,init,(int)(end-src-5),src);
    Handle ctx=jsc_context_new();
    Handle result=jsc_context_evaluate(ctx,program,-1);
    Handle ex=jsc_context_get_exception(ctx);
    char *out=NULL;
    if(ex){
        char *reason=jsc_exception_to_string(ex);
        fprintf(stderr,"%s\n%s\n",reason,jsc_exception_get_backtrace_string(ex));
        g_free(reason);
    }else{
        out=jsc_value_to_string(result);
        if(!restore){
            Handle report=jsc_context_evaluate(ctx,"report",-1);
            char *info=jsc_value_to_string(report);
            puts(info);g_free(info);g_object_unref(report);
        }
    }
    if(result)g_object_unref(result);
    g_object_unref(ctx);g_free(program);g_free(init);
    return out;
}
static int diagnostic(void){
    char *dir=g_dir_make_tmp("cyberpong-test-XXXXXX",NULL);
    if(!dir)return 1;
    profile=g_build_filename(dir,"profile.json",NULL);
    char *checkpoint=exercise(0);
    char *again=checkpoint&&store(checkpoint)?exercise(1):NULL;
    int ok=again&&!strcmp(again,"resumed");
    if(ok)puts("PASS: JavaScriptCore, simulated input, offline run, JSON write, cold resume.");
    g_free(checkpoint);g_free(again);
    unlink(profile);rmdir(dir);g_free(profile);g_free(dir);
    return !ok;
}

#define CONNECT(obj,event,func) g_signal_connect_data(obj,event,(Callback)func,window,NULL,0)
int main(int argc,char **argv){
    const char *option=argc>1?argv[1]:"";
#ifdef CP_IMAGE
    int result=load_image(option);
    if(result!=-1)return result;
    if(!strcmp(option,"--appimage-extract-and-run"))option=argc>2?argv[2]:"";
#endif
    if(!strstr(page,"<title>Cyber Pong: Reboot</title>")||!strstr(page,"<script>")||
       !strstr(page,"</html>")||strstr(page,"assets/"))return 1;
    Handle icon=app_icon();
    if(!icon){fputs("Erro ao ler o ícone.\n",stderr);return 1;}
    if(!strcmp(option,"--check")||!strcmp(option,"--self-test")){
        printf("Cyber Pong 1.6.1 / WebKitGTK %u.%u / %zu bytes / icon %d px\n",
            webkit_get_major_version(),webkit_get_minor_version(),strlen(page),gdk_pixbuf_get_width(icon));
        g_object_unref(icon);
        return !strcmp(option,"--self-test")?diagnostic():0;
    }
    g_set_prgname("cyber-pong-reboot");g_set_application_name("Cyber Pong: Reboot");
    if(!gtk_init_check(NULL,NULL)){
        fputs("Não foi possível abrir a janela. Execute em uma sessão gráfica.\n",stderr);return 2;
    }
    Handle window=gtk_window_new(0),view=webkit_web_view_new();
    Handle settings=webkit_web_view_get_settings(view);
    webkit_settings_set_enable_webaudio(settings,1);
    webkit_settings_set_enable_html5_local_storage(settings,1);
    webkit_settings_set_enable_fullscreen(settings,1);
    // With no graphics device forced compositing can leave WebKit surfaces
    // white or missing images on an X11 software-only display.
    int software=!strcmp(option,"--software") ||
        (access("/dev/dri",F_OK)!=0 && access("/dev/nvidia0",F_OK)!=0);
    webkit_settings_set_enable_webgl(settings,0);
    webkit_settings_set_hardware_acceleration_policy(settings,software?2:0);
    gtk_window_set_title(window,"Cyber Pong: Reboot");
    gtk_window_set_default_size(window,1280,720);
    gtk_window_set_icon(window,icon);g_object_unref(icon);
    gtk_container_add(window,view);
    CONNECT(window,"destroy",close_game);
    CONNECT(view,"permission-request",permission);
    Handle manager=webkit_web_view_get_user_content_manager(view);
    CONNECT(manager,"script-message-received::cyberPong",message);
    if(!webkit_user_content_manager_register_script_message_handler(manager,"cyberPong"))return 1;
    char *dir=g_build_filename(g_get_user_data_dir(),"cyber-pong-reboot",NULL);
    if(!g_mkdir_with_parents(dir,0700))profile=g_build_filename(dir,"profile.json",NULL);
    g_free(dir);
    char *init=bootstrap();
    const char *src=strstr(page,"<script>")+8;
    char *html=g_strdup_printf("%.*s%s%s",(int)(src-page),page,init,src);
    Handle bytes=g_bytes_new_take(html,strlen(html));
    webkit_web_view_load_bytes(view,bytes,"text/html","UTF-8","file:///cyber-pong-reboot/index.html");
    g_bytes_unref(bytes);g_free(init);
    if(!strcmp(option,"--fullscreen"))toggle_display(window);
    gtk_widget_show_all(window);gtk_widget_grab_focus(view);
    gtk_main();g_free(profile);return 0;
}
