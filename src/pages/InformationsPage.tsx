import {
    IconBrandInstagram,
    IconBrandWhatsapp,
    IconUsers,
    IconChevronRight,
    IconBrandSafari,
    IconUsersGroup,
} from "@tabler/icons-react";
import logo from "@/assets/images/logo.webp";

const links = [
    {
        label: "Reclub PXDL",
        description: "Join our padel community and connect with fellow players.",
        href: "https://reclub.co/clubs/@pxdlgn",
        icon: IconUsersGroup,
    },
    {
        label: "Coaching Session",
        description: "Book private lessons and improve your game with our coaches.",
        href: "#",
        icon: IconUsers,
    },
    {
        label: "PXDL Pro Website",
        description: "Visit the PXDL platform and stay connected with the club community.",
        href: "https://pxdl.pro/",
        icon: IconBrandSafari,
    },
    {
        label: "WhatsApp Admin SR",
        description: "Ask questions or book a session.",
        href: "https://wa.me/6282220805022",
        icon: IconBrandWhatsapp,
    },
    {
        label: "Instagram",
        description: "Follow updates, photos, and highlights.",
        href: "https://www.instagram.com/pxdl.gn",
        icon: IconBrandInstagram,
    },
];

export default function InformationsPage() {
    return (
        <main className="min-h-screen bg-[#f7f8f5] text-[#12211c]">
            <section className="mx-auto grid min-h-screen w-full max-w-6xl items-center lg:gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-10">
                <aside className="text-center lg:text-left">
                    <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-white p-4 ring-1 ring-primary/10 lg:mx-0">
                        <img
                            src={logo}
                            alt="Padel Club"
                            className="h-full w-full object-contain"
                        />
                    </div>

                    <p className="mt-8 text-sm font-normal uppercase text-primary/70">
                        Information Hub
                    </p>
                    <h1 className="mt-3 text-2xl font-bold uppercase leading-tight text-primary sm:text-5xl">
                        Game Loud, Padel Proud
                    </h1>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#66736f] lg:mx-0">
                        Quick access to club registration, match schedules,
                        tournament info, social media, and contact channels.
                    </p>
                </aside>

                <div className="mx-auto w-full max-w-xl">
                    <div className="grid gap-3">
                        {links.map((item) => {
                            const Icon = item.icon;

                            return (
                                <a
                                    key={item.label}
                                    href={item.href}
                                    className="group flex items-center gap-4 border border-primary/10 bg-white p-4 transition hover:border-primary/30 hover:bg-primary hover:text-white"
                                >
                                    <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-primary/10 text-primary transition group-hover:bg-white/15 group-hover:text-white">
                                        <Icon size={22} />
                                    </span>

                                    <span className="min-w-0 flex-1 text-left">
                                        <span className="block text-base font-bold">
                                            {item.label}
                                        </span>
                                        <span className="mt-1 block text-sm leading-5 text-[#66736f] transition group-hover:text-white/80">
                                            {item.description}
                                        </span>
                                    </span>

                                    <IconChevronRight
                                        size={20}
                                        className="shrink-0 text-primary transition group-hover:translate-x-1 group-hover:text-white"
                                    />
                                </a>
                            );
                        })}
                    </div>
                </div>
            </section>
        </main>
    );
}
