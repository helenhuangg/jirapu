"use client";
import {defineConfig} from "sanity";
import {structureTool} from "sanity/structure";
import {schemaTypes} from "./sanity/schema";

const projectId=process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset=process.env.NEXT_PUBLIC_SANITY_DATASET||"production";
const sections=[
  ["homeContent","Home"],["commissionContent","Commissions"],["aboutContent","About"],["musicContent","Music player"],["footerContent","Footer"]
] as const;
const singletonTypes=new Set<string>(sections.map(([type])=>type));
export const config=projectId?defineConfig({
  name:"jirapu",title:"Jirapu — Content Studio",projectId,dataset,basePath:"/studio",
  plugins:[structureTool({structure:S=>S.list().title("Website content").items(sections.map(([type,title])=>S.listItem().title(title).id(type).child(S.document().schemaType(type).documentId(type).initialValueTemplate(type).title(title))))})],
  schema:{types:schemaTypes},
  document:{newDocumentOptions:options=>options.filter(option=>!singletonTypes.has(option.templateId)),actions:(actions,context)=>singletonTypes.has(context.schemaType)?actions.filter(a=>a.action!=="duplicate"&&a.action!=="delete"):actions},
}):null;
