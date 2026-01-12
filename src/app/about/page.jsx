import AboutUs from "@/component/AboutUs";
import Navbar from "@/component/Navbar";

export default function AboutUsPage() {
  return (
    <>
        <Navbar/>
        <div className="container">
          <AboutUs />
        </div>
    </>
  );
}
