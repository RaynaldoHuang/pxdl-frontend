import logowhite from "@/assets/images/logowhite.webp";

const navItems = [
    {
        label: "TOURNAMENTS",
        href: "#",
        dropdown: [
            "Premier Padel Tour",
            "FIP Tour",
            "Club Tournaments",
            "Local Championships",
            "Upcoming Events",
            "Tournament Calendar",
        ],
    },
    {
        label: "RANKINGS",
        href: "#",
        dropdown: [
            "Men's Rankings",
            "Women's Rankings",
            "Club Rankings",
            "Junior Rankings",
            "Historical Statistics",
            "Ranking Rules",
        ],
    },
    { label: "ABOUT US", href: "#" },
    {
        label: "NEWS & MEDIA",
        href: "#",
        dropdown: [
            "Latest News",
            "Match Highlights",
            "Photo Gallery",
            "Video Gallery",
            "Press Releases",
            "Interviews",
        ],
    },
    { label: "ACADEMY", href: "#" },
    { label: "RECLUB", href: "#" }
];

export default function Navbar() {
    return (
        <header className="sticky top-0 z-50 bg-primary">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="flex h-18 items-center justify-between">
                    <a href="#" className="flex items-center">
                        <img
                            src={logowhite}
                            alt="Padel Club"
                            className="h-8 w-auto"
                        />
                    </a>

                    <nav className="hidden items-center gap-10 lg:flex">
                        {navItems.map((item) => (
                            <div key={item.label} className="group relative">
                                <a
                                    href={item.href}
                                    className="flex items-center gap-3 py-7 text-sm font-bold text-white transition hover:text-white/75"
                                >
                                    {item.label}
                                    {item.dropdown && (
                                        <span className="mt-0.5 h-0 w-0 border-x-[7px] border-t-8 border-x-transparent border-t-white transition group-hover:border-t-white/75" />
                                    )}
                                </a>

                                {item.dropdown && (
                                    <div className="invisible absolute left-0 top-full w-80 translate-y-3 bg-[#f2f2f2] py-3 opacity-0 transition duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                                        {item.dropdown.map((dropdownItem) => (
                                            <a
                                                key={dropdownItem}
                                                href="#"
                                                className="flex items-center justify-between px-5 py-3 text-base font-bold text-[#183056] transition hover:bg-white hover:text-primary"
                                            >
                                                {dropdownItem}
                                                <span className="h-0 w-0 border-y-[5px] border-l-[7px] border-y-transparent border-l-[#183056]" />
                                            </a>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </nav>

                    <button
                        type="button"
                        className="flex h-10 w-10 items-center justify-center text-white lg:hidden"
                        aria-label="Open navigation"
                    >
                        <span className="space-y-1.5">
                            <span className="block h-0.5 w-6 bg-white" />
                            <span className="block h-0.5 w-6 bg-white" />
                            <span className="block h-0.5 w-6 bg-white" />
                        </span>
                    </button>
                </div>

                <nav className="grid gap-1 border-t border-white/10 py-4 lg:hidden">
                    {navItems.map((item) => (
                        <details key={item.label} className="group">
                            <summary className="flex cursor-pointer list-none items-center justify-between py-2 text-sm font-bold text-white">
                                {item.label}
                                {item.dropdown && (
                                    <span className="h-0 w-0 border-x-[6px] border-t-[7px] border-x-transparent border-t-white transition group-open:rotate-180" />
                                )}
                            </summary>

                            {item.dropdown && (
                                <div className="mt-2 bg-white/10 py-2">
                                    {item.dropdown.map((dropdownItem) => (
                                        <a
                                            key={dropdownItem}
                                            href="#"
                                            className="block px-4 py-2 text-sm font-medium text-white/85"
                                        >
                                            {dropdownItem}
                                        </a>
                                    ))}
                                </div>
                            )}
                        </details>
                    ))}
                </nav>
            </div>
        </header>
    );
}
