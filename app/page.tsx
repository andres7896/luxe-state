import { Navbar } from"@/components/layout/Navbar";
import { NavbarTools } from"@/components/home/NavbarTools";
import { FeaturedCollections } from"@/components/home/FeaturedCollections";
import { NewInMarket } from"@/components/home/NewInMarket";

export default function Home() {
 return (
 <>
 <Navbar />
 <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
 <NavbarTools />
 <FeaturedCollections />
 <NewInMarket />
 </main>
 </>
 );
}
