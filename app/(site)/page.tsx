import Home from "@/components/home";
import {getSiteContent} from "@/lib/site-content";
export default async function HomePage() {const {home,homeStickers}=await getSiteContent();return <Home content={home} stickers={homeStickers}/>;}
