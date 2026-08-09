import { Header } from "@/sections/Header";
import { Hero } from "@/sections/Hero";
import { Products } from "@/sections/Products";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero />
        <Products />
      </main>
    </>
  );
}
