import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/header";
import { PenTool, BookOpen, Users, DollarSign, Mail, Archive, ArrowRight, CheckCircle } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container mx-auto px-4 py-20 md:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border bg-card text-sm">
                <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                <span className="text-muted-foreground">Join 10,000+ writers and readers</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold leading-tight">
                Share your ideas.
                <span className="block text-primary">Build your audience.</span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground max-w-lg leading-relaxed">
                InkFlow is the modern newsletter platform for independent writers. 
                Publish premium content, grow your subscriber base, and earn from your writing.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" asChild className="text-base" data-testid="button-start-writing">
                  <a href="/api/login">
                    Start Writing Free
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild className="text-base" data-testid="button-browse-writers">
                  <Link href="/writers">
                    <BookOpen className="mr-2 h-4 w-4" />
                    Browse Writers
                  </Link>
                </Button>
              </div>
              
              <div className="flex items-center gap-6 pt-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-accent" />
                  <span>Free to start</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-accent" />
                  <span>No credit card required</span>
                </div>
              </div>
            </div>
            
            <div className="relative hidden lg:block">
              <div className="relative aspect-[4/3] rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 p-8 shadow-2xl">
                <div className="absolute inset-4 rounded-xl bg-card shadow-lg overflow-hidden">
                  <div className="h-full flex flex-col">
                    <div className="border-b p-4 flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-destructive/50" />
                      <div className="h-3 w-3 rounded-full bg-yellow-500/50" />
                      <div className="h-3 w-3 rounded-full bg-accent/50" />
                    </div>
                    <div className="flex-1 p-6 space-y-4">
                      <div className="h-6 w-3/4 rounded bg-muted animate-pulse" />
                      <div className="space-y-2">
                        <div className="h-4 w-full rounded bg-muted/70" />
                        <div className="h-4 w-5/6 rounded bg-muted/70" />
                        <div className="h-4 w-4/6 rounded bg-muted/70" />
                      </div>
                      <div className="pt-4 space-y-2">
                        <div className="h-4 w-full rounded bg-muted/50" />
                        <div className="h-4 w-full rounded bg-muted/50" />
                        <div className="h-4 w-3/4 rounded bg-muted/50" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-accent/30 blur-2xl" />
              <div className="absolute -top-6 -left-6 h-32 w-32 rounded-full bg-primary/20 blur-3xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-32 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
              Everything you need to succeed
            </h2>
            <p className="text-lg text-muted-foreground">
              Powerful tools for writers, seamless experience for readers
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover-elevate group">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <PenTool className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Beautiful Editor</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Write with our distraction-free editor. Focus on your content while we handle the formatting.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate group">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                  <DollarSign className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold">Paid Subscriptions</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Set your own price and start earning. Keep most of what you make with our fair revenue share.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate group">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Email Delivery</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Newsletters delivered straight to inboxes. Reliable delivery with beautiful formatting.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate group">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                  <Archive className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold">Full Archive</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Subscribers get access to your complete archive. Build lasting value with every issue.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate group">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Free Previews</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Hook readers with free previews. Let your writing speak for itself before they subscribe.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate group">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                  <Users className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold">Subscriber Management</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Track your growth with simple analytics. Know your audience and what resonates with them.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <Card className="bg-gradient-to-r from-primary/5 to-accent/5 border-0">
            <CardContent className="p-8 md:p-12 text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-serif font-bold">
                Ready to start your newsletter?
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join thousands of writers who have built thriving newsletters on InkFlow.
                Start free, upgrade when you're ready.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Button size="lg" asChild className="text-base" data-testid="button-get-started-cta">
                  <a href="/api/login">
                    Get Started for Free
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
                <BookOpen className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-serif font-bold">InkFlow</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} InkFlow. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
