import { useEffect } from "react";
import { useRouter } from "next/router";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const timeout = setTimeout(() => {
      router.replace("/shop");
    }, 1700);

    return () => clearTimeout(timeout);
  }, [router]);

  return (
    <div className="landing-screen">
      <img src="/logo/centimo.png" alt="Centimo" className="landing-logo" />
    </div>
  );
}
