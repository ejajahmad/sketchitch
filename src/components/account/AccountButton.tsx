"use client";

import { useRef, useState } from "react";
import { useCloseOnOutsideOrEscape } from "@/components/ui/useCloseOnOutsideOrEscape";
import { SignInDialog } from "./SignInDialog";
import { SignOutDialog } from "./SignOutDialog";
import { syncLabel } from "./syncLabel";
import { useAccount, useSyncStatus } from "./useAccount";
import styles from "./Account.module.css";

/** "Sign in" when signed out; otherwise the person's avatar, with sync status and sign-out in a menu. */
export function AccountButton({
  className,
  signInLabel = "Sign in to sync",
}: {
  className?: string;
  signInLabel?: string;
}) {
  const account = useAccount();
  const syncStatus = useSyncStatus();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<"sign-in" | "sign-out" | null>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  useCloseOnOutsideOrEscape(menuOpen, wrapper, setMenuOpen);

  if (account.status === "loading") return null;

  if (account.status === "signed-out") {
    return (
      <>
        <button
          type="button"
          className={className}
          title="Sign in to sync your drawings and draw together live"
          onClick={() => setDialog("sign-in")}
        >
          {signInLabel}
        </button>
        {dialog === "sign-in" && (
          <SignInDialog onClose={() => setDialog(null)} />
        )}
      </>
    );
  }

  const { name, email, photoUrl } = account.account;
  return (
    <div ref={wrapper} className={styles.accountWrapper}>
      <button
        type="button"
        className={`${className ?? ""} ${styles.avatarButton}`}
        aria-haspopup="true"
        aria-expanded={menuOpen}
        aria-label={`Account: ${name}. ${syncLabel(syncStatus)}`}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <Avatar name={name} photoUrl={photoUrl} />
        <span
          className={`${styles.statusDot} ${styles[syncStatus]}`}
          aria-hidden="true"
        />
      </button>
      {menuOpen && (
        <div className={styles.menu}>
          <p className={styles.menuName}>{name}</p>
          {email && <p className={styles.small}>{email}</p>}
          <p className={styles.menuStatus}>
            <span
              className={`${styles.statusDot} ${styles.inline} ${styles[syncStatus]}`}
              aria-hidden="true"
            />
            {syncLabel(syncStatus)}
          </p>
          <button
            type="button"
            className={styles.menuItem}
            onClick={() => {
              setMenuOpen(false);
              setDialog("sign-out");
            }}
          >
            Sign out…
          </button>
        </div>
      )}
      {dialog === "sign-out" && (
        <SignOutDialog
          syncStatus={syncStatus}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}

export function Avatar({
  name,
  photoUrl,
  size = 28,
}: {
  name: string;
  photoUrl: string | null;
  size?: number;
}) {
  if (photoUrl) {
    // A plain img: Google profile pictures come from many hosts, and this is tiny.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={styles.avatar}
        src={photoUrl}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <span
      className={styles.avatar}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
