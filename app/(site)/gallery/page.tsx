import type {Metadata} from "next";
import {getSiteContent} from "@/lib/site-content";
import "./gallery.css";
import GalleryEntrance from "@/components/gallery-entrance";

export const metadata:Metadata={title:"Gallery | Jirapu Kei"};

export default async function GalleryPage(){
  const {gallery}=await getSiteContent();
  return <GalleryEntrance>
    {gallery.length>0?<div className="gallery-masonry">
      {gallery.map((image,index)=><figure className="gallery-tile" key={image.key}>
        <picture>
          {image.smallSrc&&<source media="(max-width:700px)" srcSet={image.smallSrc}/>}
          <img src={image.src} width={image.width} height={image.height} alt={image.alt}
            loading={index<4?"eager":"lazy"} decoding="async" draggable={false}/>
        </picture>
      </figure>)}
    </div>:<p className="gallery-empty">Artwork coming soon!</p>}
  </GalleryEntrance>;
}
