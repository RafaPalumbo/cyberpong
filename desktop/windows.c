/* Offline Windows x64 launcher for the installed Microsoft Edge application host.
   Link without a CRT. No background service or listening port. */
typedef unsigned short W;
typedef unsigned long long U;
extern unsigned GetModuleFileNameW(void*,W*,unsigned);
extern unsigned GetFileAttributesW(const W*);
extern int UrlCreateFromPathW(const W*,W*,unsigned*,unsigned);
extern U ShellExecuteW(void*,const W*,const W*,const W*,const W*,int);
extern int MessageBoxW(void*,const W*,const W*,unsigned);
extern void ExitProcess(unsigned);
static W file[2048],args[8192];
void start(void){
    unsigned n=GetModuleFileNameW(0,file,2048),count=8000;
    const W *name=L"CyberPong-Reboot.html";
    const W *prefix=L"--app=\"";
    if(n>0&&n<2000){
        while(n&&file[n-1]!='\\')--n;
        while(*name)file[n++]=*name++;
        file[n]=0;
        unsigned i=0;
        while(*prefix)args[i++]=*prefix++;
        if(GetFileAttributesW(file)!=0xffffffffu&&UrlCreateFromPathW(file,args+i,&count,0)==0){
            while(args[i])++i;
            args[i]='"';args[i+1]=0;
            if(ShellExecuteW(0,L"open",L"msedge.exe",args,0,1)>32){ExitProcess(0);return;}
        }
    }
    MessageBoxW(0,L"Extraia todos os arquivos e mantenha o HTML ao lado do executavel. O aplicativo usa o Microsoft Edge. Voce tambem pode abrir o HTML no navegador.",L"Cyber Pong: Reboot",0x30);
    ExitProcess(1);
}
