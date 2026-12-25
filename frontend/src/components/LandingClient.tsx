"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./LandingClient.module.css";

export default function LandingClient() {
  const router = useRouter();

  const joinAsGuest = () => {
    const roomCode = Math.random().toString(36).slice(2, 8);
    router.push(`/${roomCode}`);
  };

  return (
    <div className={styles.page}>
      <nav className={styles.nav}>
        <div className={styles.navHeader}>
          <h2>Apna Video Call</h2>
        </div>
        <div className={styles.navList}>
          <button
            className={styles.navButton}
            onClick={joinAsGuest}
            type="button"
          >
            Join as Guest
          </button>
          <Link className={styles.navLink} href="/auth">
            Register
          </Link>
          <Link className={styles.navLink} href="/auth">
            Login
          </Link>
        </div>
      </nav>

      <main className={styles.main}>
        <div className={styles.copy}>
          <h1>
            <span>Connect</span> with your loved Ones
          </h1>
          <p>Cover a distance by Apna Video Call</p>
          <Link className={styles.getStarted} href="/auth">
            Get Started
          </Link>
        </div>
        <div className={styles.visual}>
          <Image
            alt="Apna Video Call on a mobile phone"
            className={styles.mobileImage}
            height={370}
            priority
            src="/mobile.png"
            width={355}
          />
        </div>
      </main>
    </div>
  );
}
