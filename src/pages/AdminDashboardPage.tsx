import { type FormEvent, type ReactNode, useMemo, useState } from "react";
import {
    IconAlertCircle,
    IconChevronLeft,
    IconChevronRight,
    IconDatabase,
    IconDeviceDesktopAnalytics,
    IconEdit,
    IconEye,
    IconExternalLink,
    IconImageInPicture,
    IconLayoutDashboard,
    IconLoader2,
    IconLogout,
    IconMenu2,
    IconPlus,
    IconSearch,
    IconShieldCheck,
    IconSpeakerphone,
    IconTrash,
    IconUsers,
    IconX,
} from "@tabler/icons-react";
import { type CarouselSlide, useCarousel } from "@/contexts/CarouselContext";
import { api } from "@/lib/api";

type AdminSection = "dashboard" | "carousel";
type DialogMode = "create" | "edit" | "detail";
type SlideForm = Omit<CarouselSlide, "id">;

const emptyForm: SlideForm = {
    image: "",
    eyebrow: "New Slide",
    title: "Add Your Headline",
    description: "Write a short description for this carousel slide.",
    showText: true,
    showButton: false,
    buttonLabel: "Learn More",
    buttonUrl: "#",
    isActive: true,
    sortOrder: 0,
};

async function convertImageToWebp(file: File): Promise<File> {
    const imageUrl = URL.createObjectURL(file);
    const image = new Image();

    await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("Unable to load image."));
        image.src = imageUrl;
    });

    const maxWidth = 1920;
    const maxHeight = 1080;
    const ratio = Math.min(maxWidth / image.width, maxHeight / image.height, 1);
    const width = Math.max(1, Math.round(image.width * ratio));
    const height = Math.max(1, Math.round(image.height * ratio));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
        URL.revokeObjectURL(imageUrl);
        throw new Error("Canvas is not supported.");
    }

    context.drawImage(image, 0, 0, width, height);
    URL.revokeObjectURL(imageUrl);

    for (const quality of [0.82, 0.72, 0.62, 0.52]) {
        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/webp", quality),
        );

        if (blob && blob.size <= 2 * 1024 * 1024) {
            return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.webp`, {
                type: "image/webp",
            });
        }
    }

    throw new Error("Converted image is still larger than 2MB.");
}

export default function AdminDashboardPage() {
    const { slides, isLoading, error, addSlide, updateSlide, removeSlide } = useCarousel();
    const [section, setSection] = useState<AdminSection>("dashboard");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogMode, setDialogMode] = useState<DialogMode>("create");
    const [editingSlide, setEditingSlide] = useState<CarouselSlide | null>(null);
    const [form, setForm] = useState<SlideForm>(emptyForm);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const stats = useMemo(
        () => [
            { label: "Total Slides", value: slides.length },
            { label: "Active Slides", value: slides.filter((slide) => slide.isActive).length },
            { label: "With Text", value: slides.filter((slide) => slide.showText).length },
            { label: "With Button", value: slides.filter((slide) => slide.showButton).length },
        ],
        [slides],
    );

    const openCreateDialog = () => {
            setDialogMode("create");
        setEditingSlide(null);
        setForm({ ...emptyForm, sortOrder: slides.length });
        setDialogOpen(true);
    };

    const openEditDialog = (slide: CarouselSlide) => {
        setDialogMode("edit");
        setEditingSlide(slide);
        setForm({
            image: slide.image,
            eyebrow: slide.eyebrow,
            title: slide.title,
            description: slide.description,
            showText: slide.showText,
            showButton: slide.showButton,
            buttonLabel: slide.buttonLabel,
            buttonUrl: slide.buttonUrl,
            isActive: slide.isActive,
            sortOrder: slide.sortOrder,
        });
        setDialogOpen(true);
    };

    const openDetailDialog = (slide: CarouselSlide) => {
        setDialogMode("detail");
        setEditingSlide(slide);
        setForm({
            image: slide.image,
            eyebrow: slide.eyebrow,
            title: slide.title,
            description: slide.description,
            showText: slide.showText,
            showButton: slide.showButton,
            buttonLabel: slide.buttonLabel,
            buttonUrl: slide.buttonUrl,
            isActive: slide.isActive,
            sortOrder: slide.sortOrder,
        });
        setDialogOpen(true);
    };

    const closeDialog = () => {
        setDialogOpen(false);
        setEditingSlide(null);
        setForm(emptyForm);
        setUploadError(null);
        setIsUploading(false);
    };

    const handleImageUpload = async (file: File) => {
        if (file.size > 2 * 1024 * 1024) {
            setUploadError("Ukuran gambar maksimal 2MB.");
            return;
        }

        setIsUploading(true);
        setUploadError(null);

        try {
            const webpFile = await convertImageToWebp(file);
            const data = new FormData();
            data.append("image", webpFile);

            const response = await api.post<{ url: string }>("/carousel-images", data, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            setForm((current) => ({ ...current, image: response.data.url }));
        } catch {
            setUploadError("Gagal upload gambar. Pastikan file JPG, PNG, atau WEBP maksimal 2MB.");
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (dialogMode === "detail") {
            closeDialog();
            return;
        }

        if (dialogMode === "edit" && editingSlide) {
            void updateSlide(editingSlide.id, form).then(closeDialog);
            return;
        }

        void addSlide(form).then(closeDialog);
    };

    const sidebarWidth = sidebarCollapsed ? "lg:pl-20" : "lg:pl-72";

    return (
        <main className="min-h-screen bg-[#f4f6f2] text-[#12211c]">
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar overlay"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-black/35 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-primary text-white transition-all duration-300 ${sidebarCollapsed ? "lg:w-20" : "lg:w-72"
                    } ${sidebarOpen ? "w-72 translate-x-0" : "w-72 -translate-x-full lg:translate-x-0"}`}
            >
                <div className={`flex h-20 items-center border-b border-white/10 px-5 ${sidebarCollapsed ? "lg:justify-center lg:px-0" : "justify-between"}`}>
                    <div className={`flex items-center gap-4 ${sidebarCollapsed ? "lg:hidden" : ""}`}>
                        <div>
                            <p className="text-xl font-bold">PXDL Studio</p>
                            <p className="text-sm text-white/70">Management</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="flex h-10 w-10 items-center justify-center text-white lg:hidden"
                        aria-label="Close sidebar"
                    >
                        <IconX size={22} />
                    </button>
                    <button
                        type="button"
                        onClick={() => setSidebarCollapsed((value) => !value)}
                        className="hidden aspect-square w-11 items-center justify-center rounded-md bg-white/10 text-white transition hover:bg-white/15 lg:flex"
                        aria-label="Toggle sidebar"
                    >
                        {sidebarCollapsed ? <IconChevronRight size={20} /> : <IconChevronLeft size={20} />}
                    </button>
                </div>

                <nav className={`grid ${sidebarCollapsed ? "gap-3 p-3 lg:justify-items-center" : "gap-2 p-4"}`}>
                    <SidebarSection label="Workspace" collapsed={sidebarCollapsed} />
                    <SidebarButton
                        icon={<IconLayoutDashboard size={20} />}
                        label="Dashboard"
                        active={section === "dashboard"}
                        collapsed={sidebarCollapsed}
                        onClick={() => {
                            setSection("dashboard");
                            setSidebarOpen(false);
                        }}
                    />
                    <SidebarButton
                        icon={<IconUsers size={20} />}
                        label="Members"
                        active={false}
                        collapsed={sidebarCollapsed}
                        onClick={() => undefined}
                    />
                    <SidebarSection label="Konten" collapsed={sidebarCollapsed} />
                    <SidebarButton
                        icon={<IconImageInPicture size={20} />}
                        label="Hero Banner"
                        active={section === "carousel"}
                        collapsed={sidebarCollapsed}
                        onClick={() => {
                            setSection("carousel");
                            setSidebarOpen(false);
                        }}
                    />
                    <SidebarButton
                        icon={<IconSpeakerphone size={20} />}
                        label="Pengumuman"
                        active={false}
                        collapsed={sidebarCollapsed}
                        onClick={() => undefined}
                    />
                    <SidebarSection label="Pengaturan" collapsed={sidebarCollapsed} />
                    <SidebarButton
                        icon={<IconShieldCheck size={20} />}
                        label="User & Role"
                        active={false}
                        collapsed={sidebarCollapsed}
                        onClick={() => undefined}
                    />
                    <a
                        href="/"
                        className={`mt-4 flex items-center gap-3 rounded-md px-4 py-3 text-sm font-bold text-white/75 transition hover:bg-white/10 hover:text-white ${sidebarCollapsed ? "lg:aspect-square lg:w-14 lg:justify-center lg:px-0 lg:py-0" : ""
                            }`}
                    >
                        <IconDeviceDesktopAnalytics size={20} />
                        <span className={sidebarCollapsed ? "lg:hidden" : ""}>View Website</span>
                        <IconExternalLink size={15} className={sidebarCollapsed ? "hidden" : "ml-auto"} />
                    </a>
                </nav>

                <div className={`mt-auto border-t border-white/10 ${sidebarCollapsed ? "p-3 lg:flex lg:justify-center" : "p-4"}`}>
                    <div className={`flex items-center justify-between rounded-md border border-white/15 bg-white/10 ${sidebarCollapsed ? "lg:aspect-square lg:w-14 lg:justify-center lg:p-0" : "p-4"}`}>
                        <div className={`flex items-center gap-3 ${sidebarCollapsed ? "lg:hidden" : ""}`}>
                            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-primary">
                                A
                            </div>
                            <div>
                                <p className="text-sm font-bold">Admin PXDL</p>
                                <p className="text-xs text-white/70">Super Admin</p>
                            </div>
                        </div>
                        <IconLogout
                            size={20}
                            className="text-white/70"
                        />
                    </div>
                </div>
            </aside>

            <section className={`transition-all duration-300 ${sidebarWidth}`}>
                <header className={`fixed right-0 top-0 z-30 border-b border-primary/10 bg-white/95 px-4 py-4 backdrop-blur transition-all duration-300 sm:px-5 lg:px-6 ${sidebarCollapsed ? "left-0 lg:left-20" : "left-0 lg:left-72"
                    }`}>
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-white lg:hidden"
                                aria-label="Open sidebar"
                            >
                                <IconMenu2 size={21} />
                            </button>
                            <div>
                                <p className="text-xs font-normal text-primary/60">
                                    Admin Panel
                                </p>
                                <h1 className="mt-1 text-2xl font-bold text-primary">
                                    {section === "dashboard" ? "Dashboard" : "Carousel Content"}
                                </h1>
                            </div>
                        </div>

                        {section === "carousel" && (
                            <button
                                type="button"
                                onClick={openCreateDialog}
                                className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary/90"
                            >
                                <IconPlus size={18} />
                                <span className="hidden sm:inline">Add Carousel</span>
                            </button>
                        )}
                    </div>
                </header>

                <div className="px-4 pb-10 pt-28 sm:px-5 lg:px-6">
                    {error && (
                        <div className="mb-5 flex items-center gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                            <IconAlertCircle size={19} />
                            {error}
                        </div>
                    )}

                    {section === "dashboard" ? (
                        <DashboardContent
                            stats={stats}
                            slides={slides}
                            isLoading={isLoading}
                            apiStatus={error ? "Offline" : "Online"}
                            onOpenCarousel={() => setSection("carousel")}
                        />
                    ) : (
                        <CarouselContent
                            slides={slides}
                            isLoading={isLoading}
                            onAdd={openCreateDialog}
                            onEdit={openEditDialog}
                            onDetail={openDetailDialog}
                            onDelete={(slide) => void removeSlide(slide.id)}
                            onToggleActive={(slide) =>
                                void updateSlide(slide.id, { isActive: !slide.isActive })
                            }
                        />
                    )}
                </div>
            </section>

            {dialogOpen && (
                <SlideDialog
                    form={form}
                    mode={dialogMode}
                    onClose={closeDialog}
                    onSubmit={handleSubmit}
                    isUploading={isUploading}
                    uploadError={uploadError}
                    onImageUpload={(file) => void handleImageUpload(file)}
                    onChange={(values) => setForm((current) => ({ ...current, ...values }))}
                />
            )}
        </main>
    );
}

function SidebarButton({
    icon,
    label,
    active,
    collapsed,
    onClick,
}: {
    icon: ReactNode;
    label: string;
    active: boolean;
    collapsed: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex items-center gap-3 rounded-md px-4 py-3 text-sm font-bold transition ${active ? "bg-white text-primary" : "text-white/75 hover:bg-white/10 hover:text-white"
                } ${collapsed ? "lg:aspect-square lg:w-14 lg:justify-center lg:px-0 lg:py-0" : ""}`}
        >
            {icon}
            <span className={collapsed ? "lg:hidden" : ""}>{label}</span>
        </button>
    );
}

function SidebarSection({
    label,
    collapsed,
}: {
    label: string;
    collapsed: boolean;
}) {
    return (
        <p className={`mt-6 px-4 text-xs font-bold uppercase text-white/45 ${collapsed ? "lg:hidden" : ""}`}>
            {label}
        </p>
    );
}

function DashboardContent({
    stats,
    slides,
    isLoading,
    apiStatus,
    onOpenCarousel,
}: {
    stats: Array<{ label: string; value: number }>;
    slides: CarouselSlide[];
    isLoading: boolean;
    apiStatus: string;
    onOpenCarousel: () => void;
}) {
    return (
        <div className="grid gap-6">
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <div key={stat.label} className="rounded-md border border-primary/10 bg-white p-5">
                        <p className="text-sm font-semibold text-[#66736f]">{stat.label}</p>
                        <p className="mt-3 text-4xl font-bold text-primary">{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid gap-6 xl:grid-cols-[1fr_24rem]">
                <section className="rounded-md border border-primary/10 bg-white p-6">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary/60">
                                Overview
                            </p>
                            <h2 className="mt-2 text-2xl font-bold text-primary">
                                Carousel Operations
                            </h2>
                        </div>
                        <button
                            type="button"
                            onClick={onOpenCarousel}
                            className="rounded-md bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary/90"
                        >
                            Manage
                        </button>
                    </div>

                    <div className="mt-6 grid gap-3">
                        {isLoading ? (
                            <LoadingPanel />
                        ) : (
                            slides.slice(0, 4).map((slide) => (
                                <div
                                    key={slide.id}
                                    className="flex items-center justify-between rounded-md border border-primary/10 p-3"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <img
                                            src={slide.image}
                                            alt=""
                                            className="h-14 w-20 rounded-md object-cover"
                                        />
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-primary">
                                                {slide.title || "Untitled Slide"}
                                            </p>
                                            <p className="text-xs text-[#66736f]">
                                                {slide.isActive ? "Active" : "Inactive"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                <aside className="rounded-md border border-primary/10 bg-primary p-6 text-white">
                    <p className="flex items-center gap-2 text-sm font-bold">
                        <IconDatabase size={19} />
                        API Status
                    </p>
                    <p className="mt-4 text-4xl font-bold">{apiStatus}</p>
                    <p className="mt-4 text-sm leading-6 text-white/75">
                        Admin changes are saved directly to the Laravel database and reflected on the homepage carousel.
                    </p>
                </aside>
            </div>
        </div>
    );
}

function CarouselContent({
    slides,
    isLoading,
    onAdd,
    onDetail,
    onEdit,
    onDelete,
    onToggleActive,
}: {
    slides: CarouselSlide[];
    isLoading: boolean;
    onAdd: () => void;
    onDetail: (slide: CarouselSlide) => void;
    onEdit: (slide: CarouselSlide) => void;
    onDelete: (slide: CarouselSlide) => void;
    onToggleActive: (slide: CarouselSlide) => void;
}) {
    const [search, setSearch] = useState("");
    const filteredSlides = slides.filter((slide) => {
        const keyword = search.toLowerCase();

        return [
            slide.title,
            slide.description,
            slide.buttonUrl,
            String(slide.sortOrder),
        ].some((value) => value.toLowerCase().includes(keyword));
    });

    if (isLoading) {
        return <LoadingPanel />;
    }

    return (
        <div className="grid gap-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-primary">
                        Hero Banner
                    </h2>
                    <p className="mt-1 text-sm text-[#66736f]">
                        Kelola banner carousel utama, tautan tujuan, dan urutan tampil.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onAdd}
                    className="inline-flex items-center justify-center gap-3 rounded-md bg-primary px-4 py-3 text-sm font-normal text-white transition hover:bg-primary/90"
                >
                    <IconPlus size={18} />
                    Tambah Banner
                </button>
            </div>

            <section className="overflow-hidden rounded-md border border-primary/10 bg-white">
                <div className="flex flex-col gap-4 border-b border-primary/10 p-5 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h3 className="text-xl font-semibold text-[#12211c]">
                            Daftar hero banner
                        </h3>
                        <p className="mt-1 text-sm text-[#66736f]">
                            Menampilkan {filteredSlides.length} dari {slides.length} banner
                        </p>
                    </div>

                    <label className="relative w-full md:max-w-md">
                        <IconSearch
                            size={22}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#93a0b4]"
                        />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari link atau urutan"
                            className="w-full rounded-md border border-primary/10 py-3 pl-12 pr-4 text-sm outline-none transition focus:border-primary"
                        />
                    </label>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-245 border-collapse text-left">
                        <thead className="bg-[#f8fafc] text-sm font-light text-[#66736f]">
                            <tr>
                                <th className="px-5 py-4">Banner</th>
                                <th className="px-5 py-4">Link Tujuan</th>
                                <th className="px-5 py-4">Urutan</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSlides.map((slide, index) => (
                                <tr key={slide.id} className="border-t border-primary/10">
                                    <td className="px-5 py-5">
                                        <div className="flex items-center gap-4">
                                            <img
                                                src={slide.image}
                                                alt=""
                                            className="h-16 w-28 rounded-md object-cover"
                                            />
                                            <div>
                                                <p className="font-bold text-[#12211c]">
                                                    {slide.title || `Banner #${index + 1}`}
                                                </p>
                                                <p className="mt-1 text-sm text-[#66736f]">
                                                    Carousel homepage
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-5 text-[#93a0b4]">
                                        {slide.buttonUrl && slide.buttonUrl !== "#"
                                            ? slide.buttonUrl
                                            : "Tanpa link"}
                                    </td>
                                    <td className="px-5 py-5">
                                        <span className="inline-flex min-w-14 justify-center rounded-md border border-primary/10 px-4 py-2 font-bold text-primary">
                                            {slide.sortOrder + 1}
                                        </span>
                                    </td>
                                    <td className="px-5 py-5">
                                        <button
                                            type="button"
                                            onClick={() => onToggleActive(slide)}
                                            className={`rounded-md border px-4 py-2 text-sm font-bold transition ${slide.isActive
                                                ? "border-primary/20 bg-primary/10 text-primary hover:bg-primary hover:text-white"
                                                : "border-[#d8dee8] bg-[#f8fafc] text-[#66736f] hover:border-primary hover:text-primary"
                                                }`}
                                        >
                                            {slide.isActive ? "Aktif" : "Nonaktif"}
                                        </button>
                                    </td>
                                    <td className="px-5 py-5">
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => onDetail(slide)}
                                                className="inline-flex items-center gap-2 rounded-md border border-primary/10 px-4 py-2 text-sm font-bold text-primary transition hover:bg-primary hover:text-white"
                                            >
                                                <IconEye size={17} />
                                                Detail
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onEdit(slide)}
                                                className="inline-flex items-center gap-2 rounded-md border border-primary/10 px-4 py-2 text-sm font-bold text-primary transition hover:bg-primary hover:text-white"
                                            >
                                                <IconEdit size={17} />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDelete(slide)}
                                                disabled={slides.length === 1}
                                                className="inline-flex items-center gap-2 rounded-md border border-red-200 px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <IconTrash size={17} />
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

function SlideDialog({
    form,
    mode,
    onClose,
    onSubmit,
    isUploading,
    uploadError,
    onImageUpload,
    onChange,
}: {
    form: SlideForm;
    mode: DialogMode;
    onClose: () => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    isUploading: boolean;
    uploadError: string | null;
    onImageUpload: (file: File) => void;
    onChange: (values: Partial<SlideForm>) => void;
}) {
    const isDetail = mode === "detail";
    const isEditing = mode === "edit";

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 px-4 py-6">
            <form
                onSubmit={onSubmit}
                className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-md bg-white"
            >
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-primary/10 bg-white px-6 py-5">
                    <div>
                        <p className="text-sm font-bold uppercase tracking-[0.22em] text-primary">
                            {isDetail ? "Detail Banner" : isEditing ? "Edit Banner" : "Banner Baru"}
                        </p>
                        <h2 className="mt-2 text-3xl font-bold text-primary">
                            {isDetail ? "Detail Hero Banner" : isEditing ? "Edit Hero Banner" : "Tambah Hero Banner"}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-10 w-10 items-center justify-center rounded-md bg-[#f4f6f2] text-primary"
                        aria-label="Close dialog"
                    >
                        <IconX size={21} />
                    </button>
                </div>

                <div className="grid gap-6 p-6">
                    <Field label="Gambar banner">
                        <label className={`block overflow-hidden rounded-md border border-dashed transition ${isDetail ? "" : "cursor-pointer"} ${form.image ? "border-primary/25 bg-[#f8fafc]" : "border-primary/40 bg-primary/5 hover:border-primary hover:bg-primary/10"}`}>
                            <div className="flex min-h-80 items-center justify-center">
                                {form.image ? (
                                    <img src={form.image} alt="" className="h-full max-h-80 w-full object-cover" />
                                ) : (
                                    <div className="text-center text-primary/55">
                                        <IconImageInPicture size={54} className="mx-auto" />
                                        <p className="mt-4 text-lg font-bold text-primary">
                                            {isUploading ? "Mengupload gambar..." : "Pilih gambar banner"}
                                        </p>
                                        <p className="mt-2 text-sm text-[#66736f]">
                                            JPG, PNG, atau WEBP. Maksimal 2MB. Rekomendasi 1920 x 1080 px.
                                        </p>
                                    </div>
                                )}
                            </div>
                            {!isDetail && (
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    disabled={isUploading}
                                    onChange={(event) => {
                                        const file = event.target.files?.[0];

                                        if (file) {
                                            onImageUpload(file);
                                        }

                                        event.target.value = "";
                                    }}
                                    className="hidden"
                                />
                            )}
                        </label>
                        {!isDetail && (
                            <div className="mt-2">
                                <p className="mt-2 text-xs leading-5 text-[#66736f]">
                                    Klik area gambar untuk memilih file. File akan dikonversi otomatis ke WebP.
                                </p>
                                {uploadError && (
                                    <p className="mt-2 text-sm font-semibold text-red-600">
                                        {uploadError}
                                    </p>
                                )}
                            </div>
                        )}
                    </Field>

                    <div className="grid gap-4">
                        <Field label="Image URL">
                            <input
                                value={form.image}
                                disabled={isDetail}
                                onChange={(event) => onChange({ image: event.target.value })}
                                className="admin-input"
                                placeholder="/images/img1.webp"
                            />
                        </Field>

                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="Link tujuan">
                                <input
                                    value={form.buttonUrl}
                                    disabled={isDetail}
                                    onChange={(event) => onChange({ buttonUrl: event.target.value })}
                                    className="admin-input"
                                    placeholder="/products atau https://example.com"
                                />
                            </Field>
                            <Field label="Urutan tampil">
                                <input
                                    type="number"
                                    min={0}
                                    value={form.sortOrder}
                                    disabled={isDetail}
                                    onChange={(event) => onChange({ sortOrder: Number(event.target.value) })}
                                    className="admin-input"
                                />
                            </Field>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <ToggleField
                                label="Banner aktif"
                                checked={form.isActive}
                                disabled={isDetail}
                                onChange={(isActive) => onChange({ isActive })}
                            />
                            <ToggleField
                                label="Tampilkan teks"
                                checked={form.showText}
                                disabled={isDetail}
                                onChange={(showText) => onChange({ showText })}
                            />
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="Eyebrow">
                                <input
                                    value={form.eyebrow}
                                    disabled={isDetail || !form.showText}
                                    onChange={(event) => onChange({ eyebrow: event.target.value })}
                                    className="admin-input"
                                />
                            </Field>
                            <Field label="Title">
                                <input
                                    value={form.title}
                                    disabled={isDetail || !form.showText}
                                    onChange={(event) => onChange({ title: event.target.value })}
                                    className="admin-input"
                                />
                            </Field>
                        </div>

                        <Field label="Description">
                            <textarea
                                value={form.description}
                                disabled={isDetail || !form.showText}
                                rows={4}
                                onChange={(event) => onChange({ description: event.target.value })}
                                className="admin-input resize-none"
                            />
                        </Field>

                        <ToggleField
                            label="Tampilkan tombol"
                            checked={form.showButton}
                            disabled={isDetail}
                            onChange={(showButton) => onChange({ showButton })}
                        />

                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="Button Label">
                                <input
                                    value={form.buttonLabel}
                                    disabled={isDetail || !form.showButton}
                                    onChange={(event) => onChange({ buttonLabel: event.target.value })}
                                    className="admin-input"
                                />
                            </Field>
                            <Field label="Button URL">
                                <input
                                    value={form.buttonUrl}
                                    disabled={isDetail || !form.showButton}
                                    onChange={(event) => onChange({ buttonUrl: event.target.value })}
                                    className="admin-input"
                                />
                            </Field>
                        </div>
                    </div>
                </div>

                <div className="sticky bottom-0 flex justify-end gap-3 border-t border-primary/10 bg-white px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-md border border-primary/15 px-5 py-3 text-sm font-bold text-primary transition hover:bg-[#f4f6f2]"
                    >
                        {isDetail ? "Tutup" : "Batal"}
                    </button>
                    {!isDetail && (
                        <button
                            type="submit"
                            disabled={!form.image || isUploading}
                            className="rounded-md bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isEditing ? "Simpan Perubahan" : "Simpan Banner"}
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-bold text-primary">{label}</span>
            {children}
        </label>
    );
}

function ToggleField({
    label,
    checked,
    disabled = false,
    onChange,
}: {
    label: string;
    checked: boolean;
    disabled?: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <label className="flex items-center justify-between border border-primary/10 bg-[#f7f8f5] px-4 py-3">
            <span className="text-sm font-bold text-primary">{label}</span>
            <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={(event) => onChange(event.target.checked)}
                className="h-5 w-5 accent-primary disabled:opacity-50"
            />
        </label>
    );
}

function LoadingPanel() {
    return (
        <div className="flex min-h-64 items-center justify-center border border-primary/10 bg-white">
            <div className="flex items-center gap-3 text-sm font-bold text-primary">
                <IconLoader2 size={20} className="animate-spin" />
                Loading data
            </div>
        </div>
    );
}
