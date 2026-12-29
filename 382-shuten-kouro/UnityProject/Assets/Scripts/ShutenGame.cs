using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using UnityEngine;

// Game state is owned by this runtime; DOM template is strictly input/output.
public sealed class ShutenGame : MonoBehaviour {
    enum Mode {Title,Playing,Paused,Victory,Defeat,Timeout}
    [Serializable] class InputPacket {public float x,y; public bool slow;}
    [Serializable] class Options {public float volume=.55f; public bool reduce;}
    [Serializable] class Hud {public string state,zone; public int hp,bombs,score,left,bossHp;}
    sealed class Actor {public GameObject go; public Vector2 p,v; public int hp,kind; public float age,fire,warn,r; public bool active;}
    sealed class Shot {public GameObject go; public Vector2 p,v;public bool active;}
    sealed class Fx {public GameObject go;public float age,duration;public Vector3 start;public float scale;}
    sealed class Scenery {public GameObject go;public float x,z,speed;public int zone;public bool active;}
    const float Step=1f/60f, HalfW=4.5f, HalfH=7.2f;
    readonly string[] zoneNames={"月夜の川","鳥居の参道","竹林","桜の峡谷","神域","鬼面ボス"};
    readonly Color[] waterColors={new Color(.05f,.13f,.22f),new Color(.10f,.18f,.22f),new Color(.04f,.17f,.14f),new Color(.16f,.10f,.22f),new Color(.07f,.15f,.24f),new Color(.13f,.07f,.15f)};
    Mode mode=Mode.Title;
    float stage,acc,fireCd,waveCd,invincible,bossAt,clockHud;
    int hp=5,bombs=3,score,zone,wave,ticksElapsed;
    bool bossSpawned,pendingBomb,reduce; float volume=.55f;
    Vector2 p=new Vector2(0,-5.3f), webDir; bool webSlow;
    Camera cam; Renderer[] playerRenderers; GameObject player,core,stageGround,moon,boss; Actor bossData; AudioSource audioSource;
    AudioClip pulse,bombSound,hitSound; Material waterMat,jadeMat,enemyShotMat,coreMat,warningMat,fxMat;
    List<Actor> enemies=new List<Actor>(); List<Shot> friendly=new List<Shot>(), hostile=new List<Shot>(); List<Fx> effects=new List<Fx>(); List<Scenery> scenery=new List<Scenery>();
    Dictionary<string,GameObject> prefabs=new Dictionary<string,GameObject>(); Dictionary<string,Material> materialCache=new Dictionary<string,Material>();
    static readonly string[] models={"Ship","Wisp","Kite","OniBoss","Torii","Lantern","Bamboo","Rock","Sakura"};
#if UNITY_WEBGL && !UNITY_EDITOR
    [DllImport("__Internal")] static extern void ShutenUpdateHUD(string json);
#endif
    void Awake(){
        gameObject.name="ShutenGame"; Application.targetFrameRate=60; QualitySettings.vSyncCount=0;
        foreach(var n in models){var m=Resources.Load<GameObject>("Models/"+n); if(m==null)throw new InvalidOperationException("Required FBX missing: "+n);prefabs.Add(n,m);}
        SetUpVisuals(); InitPools();
        audioSource=gameObject.AddComponent<AudioSource>(); audioSource.playOnAwake=false;
        pulse=Sound("hit",.12f,690,120,0.25f);bombSound=Sound("bomb",.38f,140,35,.6f);hitSound=Sound("damage",.22f,260,65,.45f);
        ResetRound();mode=Mode.Title;PublishHUD();
    }
    Material Mat(string name,Color color,bool glow=false){
        var shader=Shader.Find(glow?"Unlit/Color":"Standard");if(shader==null)shader=Shader.Find("Universal Render Pipeline/Lit");if(shader==null)throw new InvalidOperationException("Runtime shader absent");
        var m=new Material(shader);m.name=name;m.color=color; if(m.HasProperty("_Glossiness"))m.SetFloat("_Glossiness",.28f); return m;
    }
    Material ModelMaterial(string name){
        foreach(var kv in materialCache) if(name.IndexOf(kv.Key,StringComparison.OrdinalIgnoreCase)>=0)return kv.Value;
        return materialCache["Obsidian"];
    }
    void SetUpVisuals(){
        cam=new GameObject("Orthographic Camera").AddComponent<Camera>();cam.orthographic=true;cam.orthographicSize=HalfH;cam.transform.position=new Vector3(0,16,-7.2f);cam.transform.rotation=Quaternion.LookRotation(-cam.transform.position,Vector3.up);
        cam.clearFlags=CameraClearFlags.SolidColor;cam.backgroundColor=new Color(.025f,.035f,.08f);cam.nearClipPlane=.1f;cam.farClipPlane=90;
        var light=new GameObject("Moon key").AddComponent<Light>();light.type=LightType.Directional;light.color=new Color(.68f,.82f,1);light.intensity=1.2f;light.transform.rotation=Quaternion.Euler(48,-32,0);
        var warm=new GameObject("Gold rim").AddComponent<Light>();warm.type=LightType.Directional;warm.color=new Color(1,.65f,.35f);warm.intensity=.6f;warm.transform.rotation=Quaternion.Euler(36,140,0);
        RenderSettings.ambientLight=new Color(.50f,.48f,.52f);
        string[] names={"Lacquer","Gold","Ivory","Jade","Indigo","Obsidian","SpiritRed","MoonWhite","BambooGreen","Leaf","Slate","Sakura","Petal","Wood"};
        Color[] colors={new Color(.58f,.045f,.07f),new Color(.92f,.62f,.22f),new Color(.94f,.83f,.56f),new Color(.10f,.94f,.67f),new Color(.035f,.07f,.13f),new Color(.10f,.045f,.07f),new Color(1,.19f,.10f),new Color(.85f,.98f,.92f),new Color(.14f,.34f,.14f),new Color(.30f,.51f,.17f),new Color(.16f,.21f,.27f),new Color(.82f,.25f,.47f),new Color(1,.58f,.68f),new Color(.24f,.10f,.04f)};
        for(int i=0;i<names.Length;i++)materialCache.Add(names[i],Mat(names[i],colors[i],names[i]=="Jade"||names[i]=="SpiritRed"||names[i]=="MoonWhite"));
        waterMat=Mat("Night current",waterColors[0]);jadeMat=Mat("Friendly jade",new Color(.24f,1,.77f),true);enemyShotMat=Mat("Hostile amber",new Color(1,.62f,.12f),true);coreMat=Mat("Hit core",Color.white,true);warningMat=Mat("Warning",new Color(1,.31f,.22f),true);fxMat=Mat("Spirit burst",new Color(.98f,.84f,.42f),true);
        stageGround=Primitive(PrimitiveType.Cube,"River base",waterMat,new Vector3(26,.15f,42));stageGround.transform.position=new Vector3(0,-.7f,0);
        // Real 3D water strips and moon reflection, pooled with scenery.
        moon=Primitive(PrimitiveType.Sphere,"Moon reflection",Mat("Moon reflection",new Color(.35f,.52f,.55f),true),new Vector3(2.1f,.04f,2.1f));moon.transform.position=new Vector3(0,-.57f,5.1f);
        player=Model("Ship",.68f);core=Primitive(PrimitiveType.Sphere,"Hit center",coreMat,new Vector3(.16f,.10f,.16f));core.transform.SetParent(player.transform,false);core.transform.localPosition=new Vector3(0,.8f,0);playerRenderers=player.GetComponentsInChildren<Renderer>(true);
        boss=Model("OniBoss",1.25f);boss.SetActive(false);bossData=new Actor{go=boss,kind=2,r=1.6f};
        for(int i=0;i<30;i++){var g=Primitive(PrimitiveType.Cube,"Current line",Mat("Current line "+i, new Color(.16f,.27f,.31f),true),new Vector3(.025f,.018f,1.7f+(i%3)*.7f));g.transform.position=new Vector3((i*1.89f)%9f-4.5f,-.58f,(i*2.33f)%17f-8.5f);scenery.Add(new Scenery{go=g,x=g.transform.position.x,z=g.transform.position.z,speed=1.8f,zone=-1,active=true});}
        string[] prop={"Rock","Torii","Lantern","Bamboo","Sakura"};
        for(int i=0;i<5;i++)for(int j=0;j<12;j++){var g=Model(prop[i],i==1?1.1f:.8f+(j%3)*.25f);g.SetActive(false);scenery.Add(new Scenery{go=g,x=(j%2==0?-1:1)*(5.2f+(j%3)*.5f),z=-10+j*2.2f,speed=1.8f,zone=i,active=false});}
    }
    GameObject Model(string n,float scale){
        var root=new GameObject(n);var obj=Instantiate(prefabs[n],root.transform,false);obj.transform.localScale=Vector3.one*scale;
        // Imported material names are validated on the target Editor before release.
        foreach(var r in obj.GetComponentsInChildren<Renderer>()){var ms=r.sharedMaterials;for(int i=0;i<ms.Length;i++)ms[i]=ModelMaterial(ms[i]!=null?ms[i].name:r.name);r.sharedMaterials=ms;}
        if(root.GetComponentsInChildren<MeshFilter>().Length==0)throw new InvalidOperationException("FBX contains no meshes: "+n);return root;
    }
    GameObject Primitive(PrimitiveType type,string n,Material m,Vector3 s){var g=GameObject.CreatePrimitive(type);g.name=n;g.transform.localScale=s;var c=g.GetComponent<Collider>();if(c)Destroy(c);g.GetComponent<Renderer>().sharedMaterial=m;return g;}
    void InitPools(){
        for(int i=0;i<48;i++){var g=Model(i%2==0?"Wisp":"Kite",.9f);g.SetActive(false);enemies.Add(new Actor{go=g,kind=i%2,r=.51f});}
        for(int i=0;i<112;i++){var g=Primitive(PrimitiveType.Sphere,"Player shot",jadeMat,new Vector3(.11f,.11f,.48f));g.SetActive(false);friendly.Add(new Shot{go=g});}
        for(int i=0;i<220;i++){var g=Primitive(PrimitiveType.Sphere,"Hostile shot",enemyShotMat,new Vector3(.23f,.17f,.23f));g.SetActive(false);hostile.Add(new Shot{go=g});}
        for(int i=0;i<48;i++){var g=Primitive(PrimitiveType.Sphere,"Spirit fx",fxMat,Vector3.one*.2f);g.SetActive(false);effects.Add(new Fx{go=g});}
    }
    void ResetRound(){stage=acc=fireCd=waveCd=invincible=bossAt=clockHud=0;wave=zone=score=ticksElapsed=0;hp=5;bombs=3;p=new Vector2(0,-5.3f);webDir=Vector2.zero;pendingBomb=bossSpawned=false;bossData.active=false;boss.SetActive(false);bossData.hp=130;foreach(var e in enemies)Off(e);Clear(friendly);Clear(hostile);foreach(var f in effects)f.go.SetActive(false);SetZone(0);MovePlayer();player.SetActive(true);}
    public void Begin(string _){if(mode==Mode.Paused){mode=Mode.Playing;acc=0;}else if(mode!=Mode.Playing){ResetRound();mode=Mode.Playing;}PublishHUD();}
    public void TogglePause(string _){if(mode==Mode.Playing){mode=Mode.Paused;acc=0;pendingBomb=false;webDir=Vector2.zero;webSlow=false;}else if(mode==Mode.Paused){mode=Mode.Playing;acc=0;}PublishHUD();}
    public void FocusLost(string _){webDir=Vector2.zero;webSlow=false;pendingBomb=false;if(mode==Mode.Playing)TogglePause("");}
    void OnApplicationFocus(bool focused){if(!focused)FocusLost("");}
    public void SetInput(string value){var d=JsonUtility.FromJson<InputPacket>(value);if(d!=null){webDir=Vector2.ClampMagnitude(new Vector2(d.x,d.y),1);webSlow=d.slow;}}
    public void Settings(string value){var a=JsonUtility.FromJson<Options>(value);if(a!=null){volume=Mathf.Clamp01(a.volume);reduce=a.reduce;AudioListener.volume=volume;}}
    public void Bomb(string _){if(mode==Mode.Playing)pendingBomb=true;}
    void Update(){
      cam.orthographicSize=Mathf.Max(HalfH,HalfW/Mathf.Max(.1f,cam.aspect));
#if !UNITY_WEBGL || UNITY_EDITOR
      if(Input.GetKeyDown(KeyCode.Return))Begin("");if(Input.GetKeyDown(KeyCode.Escape))TogglePause("");if(Input.GetKeyDown(KeyCode.Space))Bomb("");
      webDir=Vector2.ClampMagnitude(new Vector2((Input.GetKey(KeyCode.D)||Input.GetKey(KeyCode.RightArrow)?1:0)-(Input.GetKey(KeyCode.A)||Input.GetKey(KeyCode.LeftArrow)?1:0),(Input.GetKey(KeyCode.W)||Input.GetKey(KeyCode.UpArrow)?1:0)-(Input.GetKey(KeyCode.S)||Input.GetKey(KeyCode.DownArrow)?1:0)),1);
      webSlow=Input.GetKey(KeyCode.LeftShift)||Input.GetKey(KeyCode.RightShift);
#endif
      if(mode!=Mode.Playing)return;
      acc+=Mathf.Min(Time.unscaledDeltaTime,.25f);
      int ticks=0;while(acc>=Step&&ticks++<15&&mode==Mode.Playing){Tick(Step);acc-=Step;}
      clockHud+=Time.unscaledDeltaTime;if(clockHud>.10f){clockHud=0;PublishHUD();}
    }
    void Tick(float dt){
        ticksElapsed++;stage=ticksElapsed/60f;
        int newZone=Mathf.Min(5,Mathf.FloorToInt((stage+.001f)/30f));if(zone!=newZone)SetZone(newZone);
        if(stage>=180f){End(Mode.Timeout);return;}
        invincible=Mathf.Max(0,invincible-dt);
        p+=webDir*dt*(webSlow?2.0f:4.6f);p.x=Mathf.Clamp(p.x,-HalfW+.35f,HalfW-.35f);p.y=Mathf.Clamp(p.y,-HalfH+.7f,HalfH-1.0f);MovePlayer();
        if(pendingBomb){pendingBomb=false;UseBomb();if(mode!=Mode.Playing)return;}
        fireCd-=dt;if(fireCd<=0){fireCd+=1f/6f;SpawnShot(friendly,p+new Vector2(0,.55f),new Vector2(0,11.5f));}
        if(zone<5){waveCd-=dt;if(waveCd<=0){waveCd+=zone==0?3.1f:2.55f;SpawnWave();}UpdateEnemies(dt);}
        else UpdateBoss(dt);
        UpdateShots(friendly,dt,true);if(mode!=Mode.Playing)return;UpdateShots(hostile,dt,false);
        UpdateScenery(dt);UpdateFx(dt);
    }
    void MovePlayer(){player.transform.position=World(p,.4f);player.transform.rotation=Quaternion.Euler(0,0,-webDir.x*9);core.SetActive(!reduce||webSlow||invincible<=0);player.SetActive(true);foreach(var r in playerRenderers)r.enabled=invincible<=0||reduce||Mathf.FloorToInt(invincible*6)%2==0;}
    static Vector3 World(Vector2 v,float y=.37f)=>new Vector3(v.x,y,v.y);
    void SetZone(int z){zone=z;waterMat.color=waterColors[z];moon.SetActive(z==0||z==4||z==5);
        foreach(var s in scenery){if(s.zone<0)continue;bool show=z==0?s.zone==0:z==1?s.zone==1||s.zone==2:z==2?s.zone==3:z==3?s.zone==4||s.zone==0:s.zone==1||s.zone==2||s.zone==0;s.active=show;s.go.SetActive(show);s.go.transform.position=new Vector3(s.x,-.57f,s.z);}
        waveCd=.6f;
        if(z==5){foreach(var e in enemies)Off(e);Clear(hostile);Clear(friendly);bossAt=stage+1.5f;PublishHUD();}
    }
    void UpdateScenery(float dt){foreach(var s in scenery){if(!s.active)continue;s.z-=s.speed*dt;if(s.z< -12)s.z+=26;s.go.transform.position=new Vector3(s.x,s.zone<0?-.56f:-.58f,s.z);}}
    void SpawnWave(){wave++;int count=zone==0?3:zone>=3?5:4;for(int i=0;i<count;i++){int kind=(wave+i+zone)%2;Actor a=enemies.Find(e=>!e.active&&e.kind==kind);if(a==null)break;
      float x=(i-(count-1)*.5f)*1.7f;if(zone==1)x+=(wave%2==0?-.65f:.65f);a.p=new Vector2(x,HalfH+1.1f+i*.38f);a.v=new Vector2(zone==1?(wave%2==0?.48f:-.48f):0,-1.35f-(zone*.11f));a.hp=(zone>=3?5:2)+(kind==1?1:0);a.age=0;a.fire=1.7f+i*.21f;a.warn=0;a.active=true;a.go.transform.position=World(a.p);a.go.SetActive(true);}}
    void UpdateEnemies(float dt){foreach(var e in enemies){if(!e.active)continue;e.age+=dt;e.p+=e.v*dt;if(zone>=2)e.p.x+=Mathf.Sin(e.age*2+e.kind)*dt*.45f;e.go.transform.position=World(e.p,.45f);e.go.transform.rotation=Quaternion.Euler(0,180+Mathf.Sin(e.age*3)*8,0);
      if(e.p.y< -HalfH-1){Off(e);continue;}
      if(e.age>.8f&&e.p.y<HalfH&&e.p.y>p.y+1.5f){e.fire-=dt;if(e.fire<=.55f&&e.warn<=0){e.warn=.55f;Burst(e.p,.3f,.55f);}
       if(e.fire<=0){e.fire=2.6f+.3f*e.kind;e.warn=0;Vector2 dir=zone>=2?(p-e.p).normalized:Vector2.down;SpawnShot(hostile,e.p+dir*.4f,dir*(2.6f+.17f*zone));}}
      if(e.age>1.0f&&Vector2.Distance(e.p,p)<e.r+.12f){DamagePlayer();Off(e);}
    }}
    void UpdateBoss(float dt){
        if(!bossSpawned){if(stage<bossAt)return;bossSpawned=true;bossData.active=true;bossData.hp=130;bossData.p=new Vector2(0,5.1f);bossData.age=0;bossData.fire=1.7f;bossData.warn=0;boss.SetActive(true);}
        var e=bossData;e.age+=dt;e.p.x=Mathf.Sin(e.age*.65f)*1.65f;e.go.transform.position=World(e.p,.6f);e.go.transform.rotation=Quaternion.Euler(0,Mathf.Sin(e.age)*5,0);e.fire-=dt;
        if(e.fire<=.65f&&e.warn<=0){e.warn=.65f;Burst(e.p,.9f,.65f);}
        if(e.fire<=0){int pattern=Mathf.FloorToInt(e.age/6)%2;e.fire=1.8f;e.warn=0;
            if(pattern==0){for(int i=-2;i<=2;i++){float rad=i*20*Mathf.Deg2Rad;SpawnShot(hostile,e.p+Vector2.down*.8f,new Vector2(Mathf.Sin(rad),-Mathf.Cos(rad))*3.3f);}}
            else {int safe=1+Mathf.FloorToInt(e.age)%3;for(int i=0;i<5;i++){if(i==safe)continue;SpawnShot(hostile,new Vector2(-3.6f+i*1.8f,5.7f),new Vector2(0,-3.0f));}}
        }
    }
    void SpawnShot(List<Shot> list,Vector2 at,Vector2 v){foreach(var s in list){if(s.active)continue;s.active=true;s.p=at;s.v=v;s.go.transform.position=World(at,.54f);s.go.SetActive(true);return;}}
    void UpdateShots(List<Shot> list,float dt,bool ally){foreach(var s in list){if(!s.active)continue;s.p+=s.v*dt;s.go.transform.position=World(s.p,.54f);if(Mathf.Abs(s.p.x)>HalfW+2||Mathf.Abs(s.p.y)>HalfH+2){Off(s);continue;}
        if(ally){if(bossData.active&&Vector2.Distance(s.p,bossData.p)<bossData.r){Off(s);HurtBoss(1);if(mode!=Mode.Playing)return;continue;}foreach(var e in enemies){if(!e.active||Vector2.Distance(e.p,s.p)>e.r)continue;Off(s);if(--e.hp<=0){score+=100;Burst(e.p,.45f,.32f);Off(e);Play(pulse,.45f);}break;}}
        else if(Vector2.Distance(s.p,p)<.21f){Off(s);DamagePlayer();if(mode!=Mode.Playing)return;}
    }}
    void HurtBoss(int n){if(!bossData.active)return;bossData.hp-=n;if(bossData.hp<=0){score+=2500;Burst(bossData.p,2f,.55f);bossData.active=false;boss.SetActive(false);End(Mode.Victory);}}
    void DamagePlayer(){if(invincible>0||mode!=Mode.Playing)return;hp--;invincible=2f;Play(hitSound,.7f);Burst(p,.6f,.35f);if(hp<=0)End(Mode.Defeat);}
    void UseBomb(){if(bombs<=0)return;bombs--;Clear(hostile);invincible=Mathf.Max(invincible,.8f);Burst(p,5.0f,.40f);Play(bombSound,.8f);foreach(var e in enemies){if(!e.active)continue;score+=100;Off(e);}HurtBoss(12);}
    void Burst(Vector2 at,float scale,float duration){if(reduce&&scale>1)scale=1;foreach(var f in effects){if(f.go.activeSelf)continue;f.age=0;f.duration=duration;f.start=World(at,.50f);f.scale=scale;f.go.transform.position=f.start;f.go.transform.localScale=new Vector3(.08f,.025f,.08f);f.go.SetActive(true);return;}}
    void UpdateFx(float dt){foreach(var f in effects){if(!f.go.activeSelf)continue;f.age+=dt;if(f.age>=f.duration){f.go.SetActive(false);continue;}float t=f.age/f.duration;float r=f.scale*Mathf.Sin(t*Mathf.PI);f.go.transform.localScale=new Vector3(r,.035f,r);}}
    void End(Mode result){mode=result;Clear(hostile);pendingBomb=false;PublishHUD();}
    static void Off(Actor a){a.active=false;a.go.SetActive(false);}static void Off(Shot s){s.active=false;s.go.SetActive(false);}static void Clear(List<Shot> s){foreach(var a in s)Off(a);}
    void PublishHUD(){var h=new Hud{state=mode.ToString(),zone=zone==5&&!bossSpawned?"警告：鬼面接近":zoneNames[zone],hp=hp,bombs=bombs,score=score,bossHp=bossData.active?bossData.hp:0,left=Mathf.Clamp(Mathf.CeilToInt(180-stage),0,180)};
#if UNITY_WEBGL && !UNITY_EDITOR
      ShutenUpdateHUD(JsonUtility.ToJson(h));
#endif
    }
    AudioClip Sound(string n,float sec,float first,float last,float noise){
        const int rate=22050;int len=Mathf.RoundToInt(sec*rate);float[] a=new float[len];var rng=new System.Random(41);float phase=0;for(int i=0;i<len;i++){float t=(float)i/len;phase+=2*Mathf.PI*Mathf.Lerp(first,last,t)/rate;a[i]=(Mathf.Sin(phase)*(1-noise)+(float)(rng.NextDouble()*2-1)*noise)*Mathf.Pow(1-t,3)*.35f;}var clip=AudioClip.Create(n,len,1,rate,false);clip.SetData(a,0);return clip;
    }
    void Play(AudioClip c,float gain){if(volume>0)audioSource.PlayOneShot(c,gain);}
#if UNITY_EDITOR
    // Editor-only deterministic checks use the real Tick, not an alternate game.
    // Run while playing a disposable test scene; normal playtest remains required.
    public void EditorSimulationCheck(){
        void Assert(bool ok,string label){if(!ok)throw new InvalidOperationException("SHUTEN_FAIL "+label);Debug.Log("SHUTEN_PASS "+label);}
        ResetRound();mode=Mode.Playing;
        for(int k=1;k<=9000;k++){
            invincible=2f; Tick(Step);
            if(k%1800==0)Assert(zone==Mathf.Min(5,k/1800),"zone "+zone+" at "+stage);
        }
        Assert(mode==Mode.Playing&&!bossSpawned&&stage==150f,"boss transition clears waves");
        for(int k=0;k<91;k++){invincible=2f;Tick(Step);}
        Assert(bossSpawned&&bossData.active,"boss after warning");
        HurtBoss(bossData.hp);Assert(mode==Mode.Victory,"boss defeat wins");
        Begin("");Assert(mode==Mode.Playing&&hp==5&&bombs==3&&stage==0,"retry resets");
        Bomb("");Tick(Step);Assert(bombs==2,"bomb decrements");
        invincible=0;DamagePlayer();Assert(hp==4&&invincible>0,"hit and invincibility");
        for(int k=0;k<4;k++){invincible=0;DamagePlayer();}Assert(mode==Mode.Defeat,"defeat");
        Begin("");TogglePause("");Assert(mode==Mode.Paused,"pause");float saved=stage;Begin("");Assert(mode==Mode.Playing&&stage==saved,"resume");
        ticksElapsed=10799;stage=ticksElapsed/60f;Tick(Step);Assert(mode==Mode.Timeout,"timeout not victory");
        ResetRound();mode=Mode.Title;PublishHUD();
    }
#endif
#if !UNITY_WEBGL || UNITY_EDITOR
    void OnGUI(){GUI.color=Color.white;GUI.Label(new Rect(10,10,600,30),$"HP {hp}    BOMBS {bombs}    {Mathf.CeilToInt(180-stage)}s    ZONE {zone+1}    SCORE {score}"+(bossData.active?$"    BOSS {bossData.hp}":""));if(mode!=Mode.Playing){GUI.Box(new Rect(Screen.width*.5f-155,Screen.height*.5f-90,310,180),"SHUTEN KOURO  |  "+mode);if(GUI.Button(new Rect(Screen.width*.5f-90,Screen.height*.5f-10,180,45),mode==Mode.Paused?"Resume":"Start / Retry"))Begin("");}GUI.Label(new Rect(10,Screen.height-26,650,25),"WASD / Arrows   SHIFT slow   SPACE bomb   ESC pause");}
#endif
}
