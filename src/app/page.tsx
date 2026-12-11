import { getContent } from "@/content/store";
import { Header } from "@/sections/Header";
import { Hero } from "@/sections/Hero";
import { Products } from "@/sections/Products";

export default async function Home() {
  const content = await getContent();

  return (
    <>
      <Header content={content} />
      <main className="flex-1">
        <Hero content={content} />
        <Products content={content} />
      </main>
    </>
  );
}
