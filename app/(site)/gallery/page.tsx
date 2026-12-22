import type {Metadata} from "next";
import {getSiteContent} from "@/lib/site-content";
import "./gallery.css";

export const metadata:Metadata={title:"Gallery | Jirapu Kei"};

export default async function GalleryPage(){
  const {gallery}=await getSiteContent();
  return <main className="gallery-stage" aria-label="Gallery">
    <h1 className="gallery-heading">Gallery</h1>
    {gallery.length>0?<div className="gallery-masonry">
      {gallery.map((image,index)=><figure className="gallery-tile" key={image.key}>
        <picture>
          {image.smallSrc&&<source media="(max-width:700px)" srcSet={image.smallSrc}/>}
          <img src={image.src} width={image.width} height={image.height} alt={image.alt}
            loading={index<3?"eager":"lazy"} decoding="async" draggable={false}/>
        </picture>
      </figure>)}
    </div>:<p className="gallery-empty">Artwork coming soon!</p>}
  </main>;
}
