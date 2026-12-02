import React from "react";
import {AbsoluteFill,Composition,Html5Audio,registerRoot,staticFile,useCurrentFrame} from "remotion";
import {renderVisualReact,visualBundleCheck} from "../../runtime/visual.mjs";
const sample={version:1,width:1280,height:720,title:"Compile a scientific project first",nodes:[{tag:"rect",attrs:{x:0,y:0,width:1280,height:720,fill:"#0b1b26"},children:[]},{tag:"text",attrs:{x:60,y:110,"font-size":32,fill:"#e6eff2","font-family":"DejaVu Sans, sans-serif"},children:["Compile a scientific project first"]}]};
const defaults={version:1,width:1280,height:720,fps:24,frames:[sample,sample],audio:null};
export function ScientificScene({bundle}){const frame=useCurrentFrame(),b=visualBundleCheck(bundle);return <AbsoluteFill style={{backgroundColor:"#0b1b26"}}>{renderVisualReact(b.frames[frame],React.createElement)}{b.audio?<Html5Audio src={staticFile(b.audio)}/>:null}</AbsoluteFill>;}
export function ScientificRoot(){return <Composition id="ScientificScene" component={ScientificScene} defaultProps={{bundle:defaults}} durationInFrames={2} fps={24} width={1280} height={720} calculateMetadata={({props})=>{const b=visualBundleCheck(props.bundle);return {durationInFrames:b.frames.length,fps:b.fps,width:b.width,height:b.height};}}/>;}
registerRoot(ScientificRoot);
