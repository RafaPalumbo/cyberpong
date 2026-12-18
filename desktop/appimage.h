/* Flat Type 2 image. The first, contiguous, uncompressed SquashFS extent
 * holds index.html. Direct execution reads that extent without FUSE or a
 * temporary executable. Extracted AppRun resolves the same page beside it.
 * The expected size and SHA-256 are compiled from the HTML during packaging. */
#include <elf.h>
#include <sys/stat.h>
#include <unistd.h>
#include <limits.h>
extern char *g_compute_checksum_for_data(int,const unsigned char *,size_t);
extern const char desktop_entry[];
__asm__(".pushsection .rodata\ndesktop_entry:\n.incbin \"desktop/cyber-pong-reboot.desktop\"\n.byte 0\n.popsection\n");

static char page[PAGE_SIZE_BYTES+1];
static int write_new(const char *name,const void *data,size_t size,int mode){
    FILE *out=fopen(name,"wbx");
    if(!out)return 0;
    int ok=fwrite(data,1,size,out)==size;
    if(fclose(out))ok=0;
    return ok&&chmod(name,mode)==0;
}
static int extract_files(FILE *self,size_t offset){
    if(mkdir("squashfs-root",0755))return 0;
    rewind(self);
    unsigned char *run=malloc(offset);
    if(!run||fread(run,1,offset,self)!=offset){free(run);return 0;}
    memset(run+8,0,3);
    int ok=write_new("squashfs-root/AppRun",run,offset,0755)
        &&write_new("squashfs-root/index.html",page,PAGE_SIZE_BYTES,0644)
        &&write_new("squashfs-root/cyber-pong-reboot.desktop",desktop_entry,strlen(desktop_entry),0644)
        &&write_new("squashfs-root/cyber-pong-reboot.png",icon_data,icon_end-icon_data,0644)
        &&write_new("squashfs-root/.DirIcon",icon_data,icon_end-icon_data,0644);
    free(run);return ok;
}
// -1 means proceed to the regular GTK / self-test entrypoint.
static int load_image(const char *option){
    FILE *f=fopen("/proc/self/exe","rb");
    Elf64_Ehdr hdr;
    if(!f||fread(&hdr,1,sizeof hdr,f)!=sizeof hdr)return 1;
    size_t offset=hdr.e_shoff+(size_t)hdr.e_shnum*hdr.e_shentsize;
    int image=!memcmp(hdr.e_ident+8,"AI\002",3);
    if(image){
        if(!strcmp(option,"--appimage-offset")){printf("%zu\n",offset);fclose(f);return 0;}
        if(!strcmp(option,"--appimage-version")){puts("Cyber Pong 1.3.0 • Type 2 • direct");fclose(f);return 0;}
        if(!strcmp(option,"--appimage-help")){puts("--appimage-offset --appimage-extract --appimage-extract-and-run --appimage-version");fclose(f);return 0;}
        char magic[4];
        if(fseek(f,offset,SEEK_SET)||fread(magic,1,4,f)!=4||memcmp(magic,"hsqs",4)
           ||fseek(f,offset+96,SEEK_SET))return 1;
    }else{
        fclose(f);
        char path[PATH_MAX];
        ssize_t n=readlink("/proc/self/exe",path,sizeof path-1);
        if(n<=0||n>=PATH_MAX-12)return 1;
        path[n]=0;
        char *sep=strrchr(path,'/');
        if(!sep)return 1;
        strcpy(sep+1,"index.html");
        f=fopen(path,"rb");
    }
    if(!f||fread(page,1,PAGE_SIZE_BYTES,f)!=PAGE_SIZE_BYTES)return 1;
    char *digest=g_compute_checksum_for_data(2,(unsigned char *)page,PAGE_SIZE_BYTES);
    int valid=digest&&!strcmp(digest,PAGE_DIGEST);
    g_free(digest);
    if(!valid){fclose(f);fputs("Falha ao verificar o HTML do jogo.\n",stderr);return 1;}
    if(image&&!strcmp(option,"--appimage-extract")){
        int ok=extract_files(f,offset);fclose(f);
        if(!ok)fputs("Não foi possível criar squashfs-root. Use uma pasta vazia.\n",stderr);
        return !ok;
    }
    fclose(f);
    return -1;
}
