import Image from "next/image";
import TestimonialCarousel from "./TestimonialCarousel";
import FloatingAction from "./FloatingAction";
import { HeroSection } from "../components/ui/hero-section-5";
import { getCurrentUser } from "../lib/auth/current-user";

const whatsappNumber = "6281931151888";

const bannerSlides = [
  {
    name: "Green Tamarin",
    src: "/banner/Banner Atas Green Tamarin.jpg",
  },
  {
    name: "Lavida",
    src: "/banner/Banner Atas Lavida.jpg",
  },
  {
    name: "Living Asia",
    src: "/banner/Banner Atas Living Asia.jpeg",
  },
  {
    name: "Melanesia",
    src: "/banner/Banner Atas Melanesia.jpg",
  },
  {
    name: "Polinesia",
    src: "/banner/Banner Atas Polinesia.jpg",
  },
];

const projects = [
  {
    name: "Living Asia",
    category: "Cluster premium",
    location: "Bypass Lombok",
    statusLabel: "New launch",
    image: "/portofolio/Living asia.jpg",
    hoverImage: "/portofolio/Living asia hover.jpg",
    description:
      "Kawasan hunian bergaya resort dengan pendekatan lifestyle, keamanan, dan fasilitas kawasan untuk kehidupan harian.",
    imagePlaceholder: "Resort residence",
    whatsappMessage:
      "Halo Meka Asia, saya tertarik dengan informasi unit Living Asia.",
  },
  {
    name: "Green Tamarin",
    category: "Perumahan subsidi",
    location: "Bagik Polak, Labuapi",
    statusLabel: "Available",
    description:
      "Pilihan rumah compact dengan konsep kawasan tertata untuk pembeli pertama dan keluarga muda di Lombok Barat.",
    imagePlaceholder: "Compact home",
    whatsappMessage:
      "Halo Meka Asia, saya ingin informasi lengkap tentang Green Tamarin.",
  },
  {
    name: "Lavida",
    category: "Perumahan subsidi",
    location: "Lombok",
    statusLabel: "Portfolio",
    image: "/portofolio/Lavida.jpeg",
    hoverImage: "/portofolio/Lavida hover.jpg",
    description:
      "Konsep hunian untuk gaya hidup praktis di Lombok, disiapkan sebagai slot project yang mudah diperbarui dengan foto asli.",
    imagePlaceholder: "Living court",
    whatsappMessage:
      "Halo Meka Asia, saya ingin mengetahui detail project Lavida.",
  },
  {
    name: "Melanesia",
    category: "Perumahan subsidi",
    location: "Bagik Polak, Labuapi",
    statusLabel: "Portfolio",
    image: "/portofolio/Melanesia.jpeg",
    hoverImage: "/portofolio/Melanesia hover.jpeg",
    description:
      "Pengembangan kawasan hunian yang memperkuat jejak Meka Asia di Lombok Barat dengan pilihan rumah bagi berbagai kebutuhan.",
    imagePlaceholder: "Neighborhood block",
    whatsappMessage:
      "Halo Meka Asia, saya ingin menanyakan unit Melanesia.",
  },
  {
    name: "Green Asia",
    category: "Hunian hijau",
    location: "Bagik Polak, Labuapi",
    statusLabel: "Established",
    image: "/portofolio/Green Asia.jpg",
    hoverImage: "/portofolio/Green Asia hover.jpg",
    description:
      "Pengembangan hunian dengan akses kawasan Lombok Barat dan pilihan rumah untuk kebutuhan komersil maupun subsidi.",
    imagePlaceholder: "Green neighborhood",
    whatsappMessage:
      "Halo Meka Asia, saya ingin menanyakan ketersediaan rumah di Green Asia.",
  },
  {
    name: "Polinesia",
    category: "Perumahan subsidi",
    location: "Lombok Barat",
    statusLabel: "Portfolio",
    image: "/portofolio/Polinesia.jpg",
    hoverImage: "/portofolio/Polinesia hover.jpg",
    description:
      "Bagian dari portofolio hunian Meka Asia dengan fokus pada akses, nilai kawasan, dan desain yang mudah dikembangkan.",
    imagePlaceholder: "Site plan",
    whatsappMessage:
      "Halo Meka Asia, saya ingin konsultasi tentang project Polinesia.",
  },
];

const capabilities = [
  {
    step: "01",
    title: "Land banking & masterplan",
    body: "Seleksi lahan, akses jalan, utilitas, dan potensi kawasan dipetakan sejak awal agar proyek siap tumbuh jangka panjang.",
  },
  {
    step: "02",
    title: "Residential development",
    body: "Hunian dirancang dengan tata ruang efisien, fasad rapi, dan standar bangunan yang relevan untuk iklim tropis Lombok.",
  },
  {
    step: "03",
    title: "Legal & ownership clarity",
    body: "Status lahan, perizinan, dan proses administrasi disiapkan transparan agar calon pembeli memahami tiap tahap.",
  },
  {
    step: "04",
    title: "Infrastructure delivery",
    body: "Jalan kawasan, drainase, air bersih, listrik, dan akses lingkungan dipandang sebagai satu sistem kawasan.",
  },
];

const testimonials = [
  {
    quote:
      "Proses konsultasinya jelas. Kami dibantu memahami pilihan unit, lokasi, dan tahapan pembelian sebelum mengambil keputusan.",
    name: "Keluarga Pembeli Rumah",
    meta: "Lombok Barat",
  },
  {
    quote:
      "Tim Meka Asia responsif saat menjelaskan detail kawasan. Informasi yang diberikan membuat proses survei lebih mudah.",
    name: "Calon Penghuni",
    meta: "Survey project Meka Asia",
  },
  {
    quote:
      "Kami merasa terbantu karena pilihan rumah dijelaskan sesuai kebutuhan keluarga, bukan hanya diarahkan ke satu tipe saja.",
    name: "Pembeli Pertama",
    meta: "Konsultasi hunian",
  },
  {
    quote:
      "Yang kami cari adalah lokasi strategis dan proses yang mudah dipahami. Penjelasan dari tim membuat semuanya lebih tenang.",
    name: "Investor Properti",
    meta: "Portofolio Lombok",
  },
];

const faqs = [
  {
    question: "Apakah Meka Asia menyediakan opsi KPR?",
    answer:
      "Tim Meka Asia dapat membantu konsultasi awal, simulasi kebutuhan dokumen, dan koordinasi informasi dengan mitra pembiayaan yang relevan.",
  },
  {
    question: "Apa saja portfolio properti Meka Asia?",
    answer:
      "Portfolio mencakup Perumahan Meka Asia, Living Asia, Green Asia, Green Tamarin, Polinesia, Lavida, dan Melanesia.",
  },
  {
    question: "Bagaimana status legalitas proyek?",
    answer:
      "Setiap proyek perlu dikonfirmasi langsung dengan tim sales agar calon pembeli menerima informasi legalitas dan ketersediaan terbaru.",
  },
  {
    question: "Bagaimana cara survei lokasi?",
    answer:
      "Anda dapat menghubungi WhatsApp Meka Asia untuk menjadwalkan kunjungan kantor atau site visit ke project yang diminati.",
  },
];

const contacts = [
  { label: "Whatsapp", value: "+62 819 3115 1888" },
  { label: "Kantor", value: "09.00 - 17.00, Senin - Sabtu" },
  {
    label: "Alamat",
    value: "Jl. Raden Abdul Rahman, Bagik Polak, Labuapi, Lombok Barat",
  },
  { label: "Email", value: "mekaasia.lop@gmail.com" },
];

function whatsappLink(message: string) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export default async function Home() {
  const heroMessage =
    "Halo Meka Asia, saya ingin konsultasi hunian dan project terbaru di Lombok.";
  const user = await getCurrentUser();

  return (
    <main className="min-h-screen overflow-hidden bg-[#fcf9f3] text-[#453e28]">
      <HeroSection user={user} whatsappHref={whatsappLink(heroMessage)} />

      <section id="profil" className="border-b border-[#e9edeb] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
          <div className="grid gap-10 pb-14 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="text-xs font-medium uppercase tracking-normal text-[#5e5437]">
                [01] Company profile
              </p>
              <p className="mt-10 max-w-xs text-sm leading-7 text-[#5e5437] md:mt-20">
                PT. Meka Asia Property adalah perusahaan real estate &amp;
                property yang berdiri sejak 14 Juli 2018 dan menjadi
                sub-bagian dari Daya Cipta Group. Sebagai salah satu perusahaan
                properti terbesar di Lombok, Meka Asia memiliki visi menjadi
                pengembang properti terbaik di wilayah Nusa Tenggara Barat.
              </p>
              <div className="mt-8 grid max-w-xs gap-3">
                {[
                  "Gold Winner REI Excellence Award 2024.",
                  "Gold Winner REI Excellence Award 2025.",
                ].map((award) => (
                  <div
                    key={award}
                    className="flex items-center gap-3 rounded-lg border border-[#e9edeb] bg-[#fcf9f3] p-3 shadow-[0_14px_36px_rgba(224,199,131,0.18)]"
                  >
                    <Image
                      src="/awards/rei-award-cutout.png"
                      alt="REI Award"
                      width={56}
                      height={56}
                      className="size-14 shrink-0 object-contain"
                    />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-normal text-[#5e5437]">
                        Penghargaan
                      </p>
                      <p className="mt-1 text-xs font-medium leading-4 text-[#453e28]">
                        {award}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="md:col-span-8">
              <h2 className="max-w-4xl text-3xl font-medium leading-tight tracking-normal text-[#453e28] md:text-5xl">
                Membangun hunian yang nyaman dan kawasan properti yang
                bertumbuh bersama masyarakat Lombok.
              </h2>
              <div className="profile-slideshow mt-9 overflow-hidden rounded-xl border border-[#e9edeb] bg-[#fcf9f3]">
                <div className="relative min-h-[360px] overflow-hidden bg-[#0b1711] sm:min-h-[430px]">
                  {bannerSlides.map((slide, index) => (
                    <figure
                      key={slide.name}
                      className="profile-slideshow-frame absolute inset-0"
                      style={{ animationDelay: `${index * 5}s` }}
                    >
                      <Image
                        src={slide.src}
                        alt={`Banner ${slide.name}`}
                        fill
                        sizes="(min-width: 768px) 67vw, 100vw"
                        className="object-cover"
                      />
                    </figure>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      <section id="solusi" className="lombok-pattern-section py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-10 md:grid-cols-12 md:items-end">
            <div className="md:col-span-5">
              <p className="text-xs font-medium uppercase tracking-normal text-[#234735]">
                What we build
              </p>
              <h2 className="mt-4 text-4xl font-medium leading-tight tracking-normal text-[#453e28] md:text-6xl">
                Property value is designed before construction starts.
              </h2>
            </div>
            <p className="max-w-2xl text-base leading-8 text-[#5e5437] md:col-span-6 md:col-start-7 md:text-lg">
              Kami tidak hanya menjual unit. Kami mengelola rangkaian keputusan
              dari lokasi, akses, legalitas, utilitas, arsitektur, hingga
              pengalaman pembeli agar setiap kawasan memiliki arah nilai yang
              jelas.
            </p>
          </div>

          <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-[#e9edeb] bg-[#e9edeb] md:grid-cols-2 lg:grid-cols-4">
            {capabilities.map((item) => (
              <article key={item.title} className="bg-[#fcf9f3] p-7 md:p-8">
                <div className="mb-8 flex size-11 items-center justify-center rounded-lg border border-[#bbc6c0] bg-[#f5eed9] text-sm font-semibold text-[#234735]">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold tracking-normal text-[#453e28]">
                  {item.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-[#5e5437]">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="project" className="bg-[#fcf9f3] py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="text-xs font-medium uppercase tracking-normal text-[#234735]">
                Portfolio
              </p>
              <h2 className="mt-4 text-4xl font-medium leading-tight tracking-normal text-[#453e28] md:text-6xl">
                A curated property portfolio for Lombok growth.
              </h2>
            </div>
          </div>

          <div className="mt-14 grid gap-4 lg:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project.name}
                className="group overflow-hidden rounded-xl border border-[#e9edeb] bg-[#ffffff] transition hover:border-[#bbc6c0]"
              >
                <div className="project-image relative min-h-64 overflow-hidden border-b border-[#e9edeb] bg-[#f5eed9]">
                  {project.image ? (
                    <>
                      <Image
                        src={project.image}
                        alt={`Foto ${project.name}`}
                        fill
                        sizes="(min-width: 1024px) 33vw, 100vw"
                        className="object-cover transition duration-700 group-hover:scale-[1.03] group-hover:opacity-0"
                      />
                      <Image
                        src={project.hoverImage}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, 100vw"
                        className="scale-[1.03] object-cover opacity-0 transition duration-700 group-hover:scale-100 group-hover:opacity-100"
                        aria-hidden="true"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0b1711]/34 via-transparent to-transparent" />
                    </>
                  ) : (
                    <>
                      <div className="project-grid" />
                      <div className="project-block project-block-a" />
                      <div className="project-block project-block-b" />
                      <div className="project-block project-block-c" />
                    </>
                  )}
                  <div className="absolute left-4 top-4 rounded-full border border-[#bbc6c0] bg-[#fcf9f3]/80 px-3 py-1 text-xs text-[#5e5437]">
                    {project.category}
                  </div>
                </div>
                <div className="p-6">
                  <div className="mb-4 flex items-center justify-between gap-4 text-sm text-[#5e5437]">
                    <span>{project.location}</span>
                    <span className="rounded-full border border-[#bbc6c0] bg-[#f5eed9] px-3 py-1 text-xs text-[#5e5437]">
                      {project.statusLabel}
                    </span>
                  </div>
                  <h3 className="text-2xl font-medium tracking-normal text-[#453e28]">
                    {project.name}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-[#5e5437]">
                    {project.description}
                  </p>
                  <a
                    href={whatsappLink(project.whatsappMessage)}
                    className="mt-6 inline-flex text-sm font-medium text-[#234735] underline decoration-[#e0c783] decoration-2 underline-offset-4 transition hover:text-[#234735]"
                  >
                    Discuss project
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="model" className="bg-[#453e28] py-20 text-white md:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium uppercase tracking-normal text-white/48">
                Testimoni
              </p>
              <h2 className="mt-4 text-4xl font-medium leading-tight tracking-normal text-white md:text-6xl">
                Cerita dari mereka yang mulai mencari rumah bersama Meka Asia.
              </h2>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <p className="max-w-xl text-base leading-8 text-white/62 md:text-lg">
                Pengalaman pembeli sering dimulai dari pertanyaan sederhana:
                lokasi, tipe rumah, legalitas, dan proses kepemilikan. Tim
                Meka Asia membantu menjelaskannya satu per satu.
              </p>
            </div>
          </div>

          <TestimonialCarousel testimonials={testimonials} />
        </div>
      </section>

      <section id="kontak" className="relative overflow-hidden py-24 text-white md:py-36">
        <Image
          src="/contact/living-asia-gate.jpg"
          alt=""
          fill
          sizes="100vw"
          className="absolute inset-0 object-cover object-center"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b1711]/78 via-[#0b1711]/42 to-[#0b1711]/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1711]/48 via-transparent to-white/12" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-3xl">
            <div>
              <p className="text-xs font-medium uppercase tracking-normal text-white/70">
                Contact us
              </p>
              <h2 className="mt-4 max-w-3xl text-4xl font-medium leading-tight tracking-normal md:text-6xl">
                Siap memilih hunian di Lombok?
              </h2>
              <p className="mt-6 max-w-xl text-sm leading-7 text-white/72 md:text-base">
                Hubungi tim Meka Asia untuk cek ketersediaan unit, jadwal
                survei lokasi, simulasi kebutuhan, dan informasi project
                terbaru.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={whatsappLink(
                    "Halo Meka Asia, saya ingin konsultasi properti.",
                  )}
                  className="inline-flex min-h-12 items-center justify-center rounded-lg bg-white px-5 text-sm font-medium text-[#453e28] transition hover:bg-white/88 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-white"
                >
                  Konsultasi via WhatsApp
                </a>
                <a
                  href="mailto:mekaasia.lop@gmail.com"
                  className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/24 px-5 text-sm font-medium text-white transition hover:border-white/42 hover:bg-white/10"
                >
                  Email kami
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      <section id="faq" className="border-t border-[#e9edeb] bg-[#ffffff] py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium uppercase tracking-normal text-[#234735]">
              FAQ
            </p>
            <h2 className="mt-4 text-4xl font-medium leading-tight tracking-normal text-[#453e28] md:text-6xl">
              Clear answers before you visit.
            </h2>
            <p className="mt-6 max-w-md text-base leading-8 text-[#5e5437]">
              Informasi awal untuk membantu Anda memahami pembiayaan,
              legalitas, portfolio, dan jadwal survei bersama tim Meka Asia.
            </p>
          </div>

          <div className="flex flex-col divide-y divide-[#e9edeb] border-y border-[#e9edeb] lg:col-span-7">
            {faqs.map((item) => (
              <details key={item.question} className="group [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-5 py-6 text-lg font-semibold tracking-normal text-[#453e28]">
                  {item.question}
                  <span className="shrink-0 text-[#5e5437] transition duration-300 group-open:rotate-180">
                    v
                  </span>
                </summary>
                <div className="pb-6 text-sm leading-7 text-[#5e5437] md:max-w-2xl">
                  {item.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="relative overflow-hidden bg-[#234735] text-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
          <div className="grid gap-10 border-b border-white/10 py-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative h-12 w-[240px]" aria-label="Meka Asia Property">
                <Image
                  src="/brand/meka-asia-logo-footer-white.png"
                  alt=""
                  width={240}
                  height={48}
                  className="h-12 w-auto object-contain"
                  aria-hidden="true"
                />
                <div className="absolute inset-y-0 left-[73px] right-0 bg-[#e0c783] [mask-image:url('/brand/meka-asia-logo-footer-white.png')] [mask-position:-73px_center] [mask-repeat:no-repeat] [mask-size:240px_48px]" />
              </div>
              <p className="mt-6 max-w-md text-sm leading-7 text-[#e0c783]/70">
                Pengembang real estate di Lombok yang mengelola portfolio
                hunian melalui standar perencanaan kawasan, legalitas, dan
                delivery lapangan.
              </p>
            </div>
            <div className="grid gap-8 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
              <div>
                <h4 className="text-xs font-medium uppercase tracking-normal text-[#e0c783]/60">
                  Navigate
                </h4>
                <ul className="mt-5 space-y-3 text-sm text-[#e0c783]/80">
                  <li><a href="#home" className="hover:text-[#e0c783]">Home</a></li>
                  <li><a href="#solusi" className="hover:text-[#e0c783]">Company</a></li>
                  <li><a href="#project" className="hover:text-[#e0c783]">Portfolio</a></li>
                  <li><a href="#faq" className="hover:text-[#e0c783]">FAQ</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-medium uppercase tracking-normal text-[#e0c783]/60">
                  Portfolio
                </h4>
                <ul className="mt-5 space-y-3 text-sm text-[#e0c783]/80">
                  <li>Living Asia</li>
                  <li>Green Asia</li>
                  <li>Green Tamarin</li>
                  <li>Polinesia</li>
                  <li>Lavida</li>
                  <li>Melanesia</li>
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-medium uppercase tracking-normal text-[#e0c783]/60">
                  Office
                </h4>
                <ul className="mt-5 space-y-3 text-sm text-[#e0c783]/80">
                  {contacts.map((item) => (
                    <li key={item.label}>
                      <span className="block text-[#e0c783]/60">{item.label}</span>
                      <span>{item.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 pt-8 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-5 text-xs text-[#e0c783]/60">
              <span>Kebijakan Privasi</span>
              <span>Syarat & Ketentuan</span>
              <span>Copyright 2026 Meka Asia Property</span>
            </div>
          </div>
        </div>

        <div className="pointer-events-none select-none overflow-hidden text-center">
          <p className="whitespace-nowrap text-[12vw] font-bold leading-none tracking-normal text-[#e0c783]/[0.14]">
            MEKA ASIA
          </p>
        </div>
      </footer>
      <FloatingAction />
    </main>
  );
}
