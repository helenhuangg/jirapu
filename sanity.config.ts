"use client";
import {defineConfig} from "sanity";
import {structureTool} from "sanity/structure";
import {schemaTypes} from "./sanity/schema";

import {projectId,dataset} from "./sanity/env";
const sections=[
  ["homeContent","Home"],["commissionContent","Commissions"],["galleryContent","Gallery"],["aboutContent","About"],["musicContent","Music player"],["footerContent","Footer"]
] as const;
const singletonTypes=new Set<string>(sections.map(([type])=>type));
export const config=projectId?defineConfig({
  name:"jirapu",title:"jirapu",projectId,dataset,basePath:"/studio",
  plugins:[structureTool({structure:S=>S.list().title("Website content").items(sections.map(([type,title])=>S.listItem().title(title).id(type).child(S.document().schemaType(type).documentId(type).initialValueTemplate(type).title(title))))})],
  schema:{types:schemaTypes},
  document:{newDocumentOptions:options=>options.filter(option=>!singletonTypes.has(option.templateId)),actions:(actions,context)=>singletonTypes.has(context.schemaType)?actions.filter(a=>a.action!=="duplicate"&&a.action!=="delete"):actions},
}):null;
