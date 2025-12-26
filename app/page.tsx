"use client"

import { useEffect, useState } from "react"
import { StorefrontHeader } from "@/components/storefront-header"
import { StorefrontFooter } from "@/components/storefront-footer"
import { Button } from "@/components/ui/button"
import { ArrowRight, Star, ShieldCheck, Truck, Headphones, Eye, Heart, ShoppingBag } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import apiClient from "@/lib/api-client"
import type { Product } from "@/lib/types"

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await apiClient.get<Product[]>("/products/list.php", { featured: true, limit: 4 })
        if (response.success && response.data) {
          setFeaturedProducts(response.data)
        } else {
          console.error("[v0] API Error on Home:", response.error)
        }
      } catch (error) {
        console.error("[v0] Unexpected error fetching featured products:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchFeatured()
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontHeader />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-muted/40 py-20 lg:py-32">
          <div className="container relative z-10 px-4 md:px-6">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <div className="flex flex-col gap-6">
                <div className="inline-flex w-fit items-center rounded-full border bg-card px-3 py-1 text-sm font-medium">
                  <span className="text-primary">New Season</span>
                  <span className="mx-2 h-4 w-px bg-border"></span>
                  <span>Explore Arrivals</span>
                </div>
                <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                  Premium Quality for Your Daily Lifestyle
                </h1>
                <p className="max-w-[600px] text-pretty text-lg text-muted-foreground sm:text-xl">
                  Discover our curated collection of high-end essentials designed for modern living. Quality materials,
                  timeless design.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button size="lg" asChild>
                    <Link href="/products">
                      Shop Now <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/categories">View Categories</Link>
                  </Button>
                </div>
                <div className="flex items-center gap-4 text-sm font-medium">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-8 w-8 rounded-full border-2 border-background bg-muted" />
                    ))}
                  </div>
                  <div className="flex flex-col">
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className="h-3 w-3 fill-primary text-primary" />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">Trusted by 10k+ customers</p>
                  </div>
                </div>
              </div>
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-card shadow-xl lg:aspect-auto lg:h-[600px]">
                <img
                  src="/premium-lifestyle-product-showcase.jpg"
                  alt="Premium Product Showcase"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="container py-16 px-4 md:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Truck className="h-6 w-6" />
              </div>
              <h3 className="font-semibold">Free Shipping</h3>
              <p className="text-sm text-muted-foreground">On all orders over $100</p>
            </div>
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-semibold">Secure Payment</h3>
              <p className="text-sm text-muted-foreground">100% secure transactions</p>
            </div>
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Headphones className="h-6 w-6" />
              </div>
              <h3 className="font-semibold">24/7 Support</h3>
              <p className="text-sm text-muted-foreground">Always here to help you</p>
            </div>
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Star className="h-6 w-6" />
              </div>
              <h3 className="font-semibold">Premium Quality</h3>
              <p className="text-sm text-muted-foreground">Crafted with the best materials</p>
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section className="bg-muted/30 py-16 lg:py-24">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
              <div className="flex flex-col gap-2">
                <h2 className="text-3xl font-bold tracking-tight">Featured Products</h2>
                <p className="text-muted-foreground">Our most popular items this week.</p>
              </div>
              <Button variant="ghost" className="hidden md:flex" asChild>
                <Link href="/products">
                  View All Products <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            {isLoading ? (
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="aspect-square animate-pulse rounded-xl bg-muted" />
                ))}
              </div>
            ) : (
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {featuredProducts.map((product) => (
                  <Card
                    key={product.id}
                    className="group overflow-hidden border-none shadow-sm transition-all hover:shadow-md"
                  >
                    <div className="relative aspect-square overflow-hidden bg-muted">
                      <img
                        src={(product as any).image || "/placeholder.svg"}
                        alt={product.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute right-3 top-3 flex flex-col gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                        <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full shadow-sm">
                          <Heart className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full shadow-sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                      <Badge className="absolute left-3 top-3 font-medium">New</Badge>
                    </div>
                    <CardHeader className="p-4 pb-0">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{(product as any).category_name || "Uncategorized"}</span>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-primary text-primary" />
                          <span>4.5</span>
                        </div>
                      </div>
                      <CardTitle className="line-clamp-1 mt-1 text-base">{product.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-2">
                      <span className="text-lg font-bold">${Number(product.base_price).toFixed(2)}</span>
                    </CardContent>
                    <CardFooter className="p-4 pt-0">
                      <Button className="w-full gap-2">
                        <ShoppingBag className="h-4 w-4" /> Add to Cart
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}

            <div className="mt-8 flex justify-center md:hidden">
              <Button variant="outline" className="w-full bg-transparent" asChild>
                <Link href="/products">View All Products</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="container py-16 lg:py-24 px-4 md:px-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <h2 className="text-3xl font-bold tracking-tight">Shop by Category</h2>
            <p className="max-w-[600px] text-muted-foreground">
              Explore our wide range of categories to find exactly what you're looking for.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Electronics", count: "120+ Products", image: "/categories/electronics.jpg" },
              { name: "Accessories", count: "340+ Products", image: "/categories/accessories.jpg" },
              { name: "Lifestyle", count: "210+ Products", image: "/categories/lifestyle.jpg" },
            ].map((cat) => (
              <Link
                key={cat.name}
                href={`/categories/${cat.name.toLowerCase()}`}
                className="group relative aspect-[16/10] overflow-hidden rounded-xl bg-muted"
              >
                <img
                  src={cat.image || "/placeholder.svg"}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-6 left-6 text-white">
                  <h3 className="text-xl font-bold">{cat.name}</h3>
                  <p className="text-sm text-white/80">{cat.count}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  )
}
