'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight, Menu, X } from 'lucide-react'
import { motion, useScroll } from 'motion/react'

import { Button } from '@/components/ui/button'
import { InfiniteSlider } from '@/components/ui/infinite-slider'
import { ProgressiveBlur } from '@/components/ui/progressive-blur'
import { cn } from '@/lib/utils'

type HeroSectionProps = {
  user: { id: string; role: string } | null
  whatsappHref: string
}

const menuItems = [
  { name: 'Profil', href: '#profil' },
  { name: 'Portofolio', href: '#project' },
  { name: 'Testimoni', href: '#model' },
  { name: 'Kontak', href: '#kontak' },
]

const portfolioLogos = [
  { name: 'Green Asia', src: '/logos/green-asia-marquee.png', className: 'w-[150px] max-w-none scale-110' },
  { name: 'Living Asia', src: '/logos/living-asia-marquee.png', className: 'h-[98px] w-auto' },
  { name: 'Lavida', src: '/logos/lavida-marquee.png', className: 'w-[150px] max-w-none scale-110' },
  { name: 'Melanesia', src: '/logos/melanesia-marquee.png', className: 'w-[150px] max-w-none scale-110' },
  { name: 'Polinesia', src: '/logos/polinesia-marquee.png', className: 'w-[150px] max-w-none scale-110' },
]

export function HeroSection({ user, whatsappHref }: HeroSectionProps) {
  return (
    <>
      <HeroHeader user={user} />
      <section id="home" className="relative overflow-hidden border-b border-[#dedfd8] bg-[#061322] text-white">
        <div className="absolute inset-0">
          <video
            aria-hidden="true"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="size-full object-cover object-center opacity-80"
          >
            <source src="/hero/hero-video.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-r from-[#061322]/88 via-[#061322]/54 to-[#061322]/16" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061322]/82 via-transparent to-[#061322]/24" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[86svh] max-w-7xl flex-col justify-end px-5 pb-8 pt-28 sm:px-8 md:pb-10 md:pt-32">
          <div className="max-w-5xl">
            <h1 className="hero-title max-w-5xl text-balance text-5xl font-normal leading-[0.98] tracking-normal text-white sm:text-6xl md:text-7xl lg:text-8xl xl:text-[7rem]">
              Dream home in Lombok
            </h1>
            <div aria-hidden="true" className="mt-6 h-24 sm:h-16" />

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="h-12 rounded-full bg-white pl-5 pr-3 text-base text-[#151515] hover:bg-white/88">
                <Link href={whatsappHref}>
                  <span className="text-nowrap">Konsultasi via WhatsApp</span>
                  <ChevronRight className="ml-1 size-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-white/28 bg-white/8 px-5 text-base text-white backdrop-blur-md hover:border-white/46 hover:bg-white/14">
                <Link href="#project">
                  <span className="text-nowrap">Lihat Project</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-white pb-3 pt-3">
        <div className="group relative m-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col items-center gap-4 md:flex-row">
            <div className="md:w-44 md:border-r md:border-[#dedfd8] md:pr-6">
              <p className="text-center text-sm font-medium text-[#62635d] md:text-end">Our Projects</p>
            </div>
            <div className="relative py-2 md:w-[calc(100%-11rem)]">
              <InfiniteSlider speedOnHover={20} speed={36} gap={20}>
                {portfolioLogos.map((logo) => (
                  <div className="flex h-28 w-48 shrink-0 items-center justify-center px-2" key={logo.name}>
                    <Image
                      className={cn('object-contain', logo.className)}
                      src={logo.src}
                      alt={`${logo.name} Logo`}
                      height={104}
                      width={104}
                    />
                  </div>
                ))}
              </InfiniteSlider>

              <div className="absolute inset-y-0 left-0 w-20 bg-linear-to-r from-white" />
              <div className="absolute inset-y-0 right-0 w-20 bg-linear-to-l from-white" />
              <ProgressiveBlur className="pointer-events-none absolute left-0 top-0 h-full w-20" direction="left" blurIntensity={1} />
              <ProgressiveBlur className="pointer-events-none absolute right-0 top-0 h-full w-20" direction="right" blurIntensity={1} />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function HeroHeader({ user }: Pick<HeroSectionProps, 'user'>) {
  const [menuState, setMenuState] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const { scrollYProgress } = useScroll()

  React.useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (latest) => {
      setScrolled(latest > 0.05)
    })
    return () => unsubscribe()
  }, [scrollYProgress])

  return (
    <header>
      <nav data-state={menuState && 'active'} className="group fixed z-30 w-full pt-2">
        <div className={cn('mx-auto max-w-7xl rounded-xl border border-[#dedfd8] bg-white/90 px-4 shadow-[0_14px_42px_rgba(21,21,21,0.08)] backdrop-blur-2xl transition-all duration-300 sm:px-5', scrolled && 'bg-white/95')}>
          <motion.div className={cn('relative flex flex-wrap items-center justify-between gap-4 py-1.5 duration-200 lg:gap-0 lg:py-2', scrolled && 'lg:py-2')}>
            <div className="flex w-full items-center justify-between gap-8 lg:w-auto">
              <Link href="/" aria-label="Meka Asia home" className="flex items-center">
                <Logo />
              </Link>

              <button
                onClick={() => setMenuState(!menuState)}
                aria-label={menuState ? 'Close Menu' : 'Open Menu'}
                className="relative z-20 -m-2 -mr-3 block min-h-10 min-w-10 cursor-pointer p-2 text-[#151515] lg:hidden"
              >
                <Menu className="m-auto size-6 duration-200 group-data-[state=active]:rotate-180 group-data-[state=active]:scale-0 group-data-[state=active]:opacity-0" />
                <X className="absolute inset-0 m-auto size-6 -rotate-180 scale-0 opacity-0 duration-200 group-data-[state=active]:rotate-0 group-data-[state=active]:scale-100 group-data-[state=active]:opacity-100" />
              </button>

              <div className="hidden lg:absolute lg:left-1/2 lg:top-1/2 lg:block lg:-translate-x-1/2 lg:-translate-y-1/2">
                <ul className="flex gap-5 text-sm">
                  {menuItems.map((item) => (
                    <li key={item.name}>
                      <Link href={item.href} className="block text-[#62635d] duration-150 hover:text-[#151515]">
                        <span>{item.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mb-4 hidden w-full flex-wrap items-center justify-end space-y-6 rounded-2xl border border-[#dedfd8] bg-white p-5 shadow-2xl shadow-zinc-300/20 group-data-[state=active]:block md:flex-nowrap lg:m-0 lg:flex lg:w-fit lg:gap-5 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none lg:group-data-[state=active]:flex">
              <div className="lg:hidden">
                <ul className="space-y-6 text-base">
                  {menuItems.map((item) => (
                    <li key={item.name}>
                      <Link href={item.href} className="block text-[#62635d] duration-150 hover:text-[#151515]">
                        <span>{item.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <Button asChild size="sm" className="h-8 w-full bg-[#204130] px-3 text-xs text-white hover:bg-[#173426] sm:w-auto">
                <Link href={user ? "/dashboard" : "/login"}>
                  <span>{user ? "Dashboard" : "Login"}</span>
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </nav>
    </header>
  )
}

function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/meka-asia-logo-new.png"
      alt=""
      width={180}
      height={36}
      className={cn('h-8 w-auto shrink-0 object-contain', className)}
      aria-hidden="true"
    />
  )
}
