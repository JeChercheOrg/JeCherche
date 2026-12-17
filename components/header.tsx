import { Suspense } from "react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { MessageCircle } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { HeaderNavigation } from "@/components/header-navigation";
import { HeaderSearch } from "@/components/header-search";
import { UnreadBadge } from "@/components/unread-badge";
import { UserAvatar } from "@/components/user-avatar";
import { getUnreadCount } from "@/app/actions/messages";

const navigationLabels = {
  fr: { requests: "Demandes", sellers: "Vendeurs", menu: "Menu", navigation: "Navigation principale" },
  en: { requests: "Requests", sellers: "Sellers", menu: "Menu", navigation: "Main navigation" },
  es: { requests: "Solicitudes", sellers: "Vendedores", menu: "Menú", navigation: "Navegación principal" },
  de: { requests: "Anfragen", sellers: "Verkäufer", menu: "Menü", navigation: "Hauptnavigation" },
};

const focusStyle = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-primary";
const linkStyle = `inline-flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-text-secondary hover:bg-background hover:text-text-primary ${focusStyle}`;

interface HeaderProps {
  user: { id?: string; email?: string } | null;
  locale: string;
  avatarUrl?: string | null;
  displayName?: string | null;
  isAdmin?: boolean;
  translations: {
    login: string;
    signup: string;
    publish: string;
    myListings: string;
    favorites: string;
    messages: string;
    listings: string;
    searchPlaceholder: string;
    admin?: string;
  };
}

async function HeaderUnreadBadge({ userId }: { userId: string }) {
  const count = await getUnreadCount();
  return <UnreadBadge key={userId} initialCount={count} currentUserId={userId} />;
}

export async function Header({ user, locale, avatarUrl, displayName, isAdmin, translations }: HeaderProps) {
  const [layout, home] = await Promise.all([
    getTranslations({ locale, namespace: "Layout" }),
    getTranslations({ locale, namespace: "HomePage" }),
  ]);
  const labels = navigationLabels[locale as keyof typeof navigationLabels] ?? navigationLabels.fr;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface">
      <HeaderNavigation
        menuLabel={labels.menu}
        navigationLabel={labels.navigation}
        toolbar={
          <>
            <Logo href={`/${locale}`} className={`shrink-0 rounded-sm ${focusStyle}`} />
            <div className="hidden min-w-0 flex-1 justify-center sm:flex">
              <Suspense fallback={<div className="w-full max-w-md" />}>
                <HeaderSearch locale={locale} placeholder={translations.searchPlaceholder} />
              </Suspense>
            </div>
            <div className="ml-auto flex items-center gap-1">
              {user ? (
                <>
                  <Link href={`/${locale}/messages`} prefetch={false} className={`relative ${linkStyle}`}>
                    <MessageCircle aria-hidden="true" className="h-5 w-5" />
                    <span className="sr-only lg:not-sr-only">{translations.messages}</span>
                    {user.id && (
                      <Suspense fallback={null}>
                        <HeaderUnreadBadge userId={user.id} />
                      </Suspense>
                    )}
                  </Link>
                  <Link href={`/${locale}/account`} prefetch={false} className={`${linkStyle} px-1.5`}>
                    <span aria-hidden="true">
                      <UserAvatar displayName={displayName || user.email} avatarUrl={avatarUrl} size="sm" />
                    </span>
                    <span className="sr-only lg:not-sr-only">{layout("myAccount")}</span>
                  </Link>
                </>
              ) : (
                <Link href={`/${locale}/login`} prefetch={false} className={linkStyle}>{translations.login}</Link>
              )}
            </div>
          </>
        }
      >
        <Link href={`/${locale}/listings`} prefetch={false} className={linkStyle}>{labels.requests}</Link>
        <Link href={locale === "fr" ? "/fr/vendeurs" : `/${locale}/recherche`} prefetch={false} className={linkStyle}>
          {labels.sellers}
        </Link>
        <Link
          href={`/${locale}/listings/create`}
          prefetch={false}
          className={`inline-flex min-h-11 items-center rounded-md bg-primary px-3 py-2 text-sm font-semibold text-text-primary hover:bg-primary-hover ${focusStyle}`}
        >
          {home("heroCta")}
        </Link>
        {user ? (
          <div className="flex flex-col border-t border-border pt-2 lg:ml-auto lg:flex-row lg:gap-1 lg:border-t-0 lg:pt-0">
            <Link href={`/${locale}/my-listings`} prefetch={false} className={linkStyle}>{translations.myListings}</Link>
            <Link href={`/${locale}/favorites`} prefetch={false} className={linkStyle}>{translations.favorites}</Link>
            {isAdmin && translations.admin && (
              <Link href={`/${locale}/admin`} prefetch={false} className={linkStyle}>{translations.admin}</Link>
            )}
          </div>
        ) : (
          <Link href={`/${locale}/signup`} prefetch={false} className={`${linkStyle} lg:ml-auto`}>{translations.signup}</Link>
        )}
      </HeaderNavigation>
    </header>
  );
}
