#if UNITY_EDITOR
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEditor.Build.Reporting;
using UnityEngine;
using System;
using System.IO;
using System.Linq;
public static class ShutenBuild {
    const string Scene="Assets/Scenes/Shuten.unity";
    [MenuItem("TITAN/Shuten/Prepare Scene")]
    public static void Prepare(){
        if(EditorApplication.isPlayingOrWillChangePlaymode)throw new Exception("Stop Play first");
        Directory.CreateDirectory("Assets/Scenes");
        string[] names={"Ship","Wisp","Kite","OniBoss","Torii","Lantern","Bamboo","Rock","Sakura"};
        foreach(var name in names){
          var path="Assets/Resources/Models/"+name+".fbx";
          var imp=AssetImporter.GetAtPath(path) as ModelImporter;if(imp==null)throw new Exception("Missing model "+name);
          var go=AssetDatabase.LoadAssetAtPath<GameObject>(path);
          if(go==null||go.GetComponentsInChildren<MeshFilter>(true).Length==0)throw new Exception("No meshes "+name);
          Debug.Log("SHUTEN_MODEL "+name+" meshes="+go.GetComponentsInChildren<MeshFilter>(true).Length+" scale="+imp.globalScale);
        }
        var s=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
        new GameObject("ShutenGame").AddComponent<ShutenGame>();
        EditorSceneManager.SaveScene(s,Scene);
        EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene(Scene,true)};
        PlayerSettings.companyName="TITAN";PlayerSettings.productName="Shuten Kouro";PlayerSettings.bundleVersion="1.0";PlayerSettings.colorSpace=ColorSpace.Gamma;
        PlayerSettings.WebGL.template="PROJECT:Shuten";PlayerSettings.WebGL.compressionFormat=WebGLCompressionFormat.Gzip;PlayerSettings.WebGL.decompressionFallback=true;
        // Include runtime-created material shaders in the player build.
        foreach(var name in new[]{"Standard","Unlit/Color"}) if(Shader.Find(name)==null)throw new Exception("Required shader unavailable: "+name);
        var gs=AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/GraphicsSettings.asset").FirstOrDefault();
        if(gs!=null){var so=new SerializedObject(gs);var a=so.FindProperty("m_AlwaysIncludedShaders");if(a!=null){foreach(var n in new[]{"Standard","Unlit/Color"}){var sh=Shader.Find(n);bool found=false;for(int i=0;i<a.arraySize;i++)if(a.GetArrayElementAtIndex(i).objectReferenceValue==sh)found=true;if(!found){int i=a.arraySize;a.InsertArrayElementAtIndex(i);a.GetArrayElementAtIndex(i).objectReferenceValue=sh;}}so.ApplyModifiedPropertiesWithoutUndo();}}
        AssetDatabase.SaveAssets();Debug.Log("SHUTEN_PREPARED");
    }
    [MenuItem("TITAN/Shuten/Run Simulation Checks (Play Mode)")]
    public static void SimulationChecks(){
        if(!EditorApplication.isPlaying)throw new Exception("Enter Play mode first");
        var g=UnityEngine.Object.FindFirstObjectByType<ShutenGame>();if(g==null)throw new Exception("ShutenGame absent");g.EditorSimulationCheck();
    }
    public static void BuildWebGL(){
        Prepare();
        if(!BuildPipeline.IsBuildTargetSupported(BuildTargetGroup.WebGL,BuildTarget.WebGL))throw new Exception("WebGL Build Support not installed");
        string outPath=Environment.GetEnvironmentVariable("SHUTEN_WEBGL_OUT");
        if(string.IsNullOrWhiteSpace(outPath))outPath=Path.GetFullPath("../WebGL");
        var report=BuildPipeline.BuildPlayer(new BuildPlayerOptions{scenes=new[]{Scene},locationPathName=outPath,target=BuildTarget.WebGL,options=BuildOptions.None});
        if(report.summary.result!=BuildResult.Succeeded)throw new Exception("WebGL build failed: "+report.summary.result);
        long bytes=Directory.GetFiles(outPath,"*",SearchOption.AllDirectories).Sum(f=>new FileInfo(f).Length);
        Debug.Log("SHUTEN_BUILD_OK bytes="+bytes);if(bytes>20000000)throw new Exception("Public size exceeds 20 MB: "+bytes);
    }
}
#endif
