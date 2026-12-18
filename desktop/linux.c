/* Cyber Pong for Linux x86-64. GTK 3 and WebKitGTK 4.1, using only public ABI.
   The executable contains the same standalone page as the web distribution. */
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <stdint.h>

extern const char game_page[], page_end[];
__asm__(".pushsection .rodata\n"
        "game_page:\n.incbin \"dist/CyberPong-Reboot.html\"\n"
        "page_end:\n.byte 0\n.popsection\n");

typedef void *Handle;
typedef void (*Callback)(void);
extern int gtk_init_check(int *, char ***);
extern Handle gtk_window_new(int);
extern void gtk_window_set_title(Handle, const char *);
extern void gtk_window_set_default_size(Handle,int,int);
extern void gtk_window_fullscreen(Handle), gtk_window_unfullscreen(Handle);
extern void gtk_container_add(Handle,Handle),gtk_widget_show_all(Handle);
extern void gtk_main(void),gtk_main_quit(void);
extern void g_set_prgname(const char *),g_set_application_name(const char *);
extern unsigned long g_signal_connect_data(Handle,const char *,Callback,Handle,Callback,unsigned);
extern Handle webkit_web_view_new(void),webkit_web_view_get_settings(Handle);
extern void webkit_web_view_load_html(Handle,const char *,const char *);
extern void webkit_settings_set_enable_webaudio(Handle,int);
extern void webkit_settings_set_enable_fullscreen(Handle,int);
extern void webkit_settings_set_enable_html5_local_storage(Handle,int);
extern uintptr_t webkit_pointer_lock_permission_request_get_type(void);
extern int g_type_check_instance_is_a(Handle,uintptr_t);
extern void webkit_permission_request_allow(Handle),webkit_permission_request_deny(Handle);
extern unsigned webkit_get_major_version(void),webkit_get_minor_version(void);

static int permission(Handle view,Handle request,Handle unused){
    (void)view;(void)unused;
    if(g_type_check_instance_is_a(request,webkit_pointer_lock_permission_request_get_type()))
        webkit_permission_request_allow(request);
    else webkit_permission_request_deny(request);
    return 1;
}
static int enter(Handle view,Handle window){(void)view;gtk_window_fullscreen(window);return 1;}
static int leave(Handle view,Handle window){(void)view;gtk_window_unfullscreen(window);return 1;}
static void close_game(Handle view,Handle unused){(void)view;(void)unused;gtk_main_quit();}
#define CONNECT(obj,event,func) g_signal_connect_data(obj,event,(Callback)func,window,NULL,0)
int main(int argc,char **argv){
    if(argc==2&&!strcmp(argv[1],"--check")){
        printf("WebKitGTK %u.%u / %zu bytes\n",webkit_get_major_version(),webkit_get_minor_version(),(size_t)(page_end-game_page));
        return !strstr(game_page,"<title>Cyber Pong: Reboot</title>")||!strstr(game_page,"</html>");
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
    gtk_window_set_title(window,"Cyber Pong: Reboot");
    gtk_window_set_default_size(window,1280,720);
    gtk_container_add(window,view);
    CONNECT(window,"destroy",close_game);
    CONNECT(view,"permission-request",permission);
    CONNECT(view,"enter-fullscreen",enter);
    CONNECT(view,"leave-fullscreen",leave);
    /* Stable local origin across upgrades and installation directory changes. */
    webkit_web_view_load_html(view,game_page,"file:///cyber-pong-reboot/index.html");
    gtk_widget_show_all(window);gtk_main();return 0;
}
