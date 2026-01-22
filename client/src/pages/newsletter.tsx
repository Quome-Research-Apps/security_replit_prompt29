import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, Lock, Share2 } from "lucide-react";
import type { Newsletter, WriterProfile, Subscription } from "@shared/schema";

interface NewsletterDetail {
  newsletter: Newsletter;
  writer: WriterProfile;
  hasAccess: boolean;
}

export default function NewsletterPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();

  const { data, isLoading } = useQuery<NewsletterDetail>({
    queryKey: ["/api/newsletters", id],
  });

  const formatDate = (date: string | Date | null) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="max-w-3xl mx-auto space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <div className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <Skeleton className="h-[400px]" />
          </div>
        </main>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="p-12 text-center">
              <h3 className="text-lg font-semibold mb-2">Newsletter not found</h3>
              <p className="text-muted-foreground mb-4">
                This newsletter doesn't exist or has been removed.
              </p>
              <Button asChild>
                <Link href="/writers">Browse Writers</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const { newsletter, writer, hasAccess } = data;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          {/* Back Button */}
          <Button variant="ghost" size="sm" className="mb-6" asChild data-testid="button-back">
            <Link href={`/writer/${writer.id}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to {writer.displayName}
            </Link>
          </Button>

          {/* Article Header */}
          <article>
            <header className="mb-8">
              <h1 className="text-3xl md:text-4xl font-serif font-bold mb-6 leading-tight">
                {newsletter.title}
              </h1>

              <div className="flex items-center justify-between flex-wrap gap-4">
                <Link href={`/writer/${writer.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={writer.avatarUrl || undefined} alt={writer.displayName} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {writer.displayName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{writer.displayName}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(newsletter.publishedAt)}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" data-testid="button-share">
                    <Share2 className="mr-2 h-4 w-4" />
                    Share
                  </Button>
                </div>
              </div>
            </header>

            <Separator className="my-8" />

            {/* Article Content */}
            <div className="prose-newsletter">
              {hasAccess ? (
                <div className="whitespace-pre-wrap" data-testid="text-full-content">
                  {newsletter.content}
                </div>
              ) : (
                <>
                  <div className="whitespace-pre-wrap mb-8" data-testid="text-preview-content">
                    {newsletter.previewContent}
                  </div>

                  {/* Paywall */}
                  <Card className="bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
                    <CardContent className="p-8 text-center">
                      <Lock className="h-12 w-12 mx-auto text-primary mb-4" />
                      <h3 className="text-xl font-semibold mb-2">
                        Subscribe to continue reading
                      </h3>
                      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                        This newsletter is for paid subscribers. Subscribe to {writer.displayName} for ${writer.monthlyPrice}/month to access full content.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        {isAuthenticated ? (
                          <Button size="lg" asChild data-testid="button-subscribe-paywall">
                            <Link href={`/writer/${writer.id}`}>
                              Subscribe for ${writer.monthlyPrice}/month
                            </Link>
                          </Button>
                        ) : (
                          <>
                            <Button size="lg" asChild data-testid="button-login-subscribe">
                              <a href="/api/login">Log in to Subscribe</a>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                              <Link href={`/writer/${writer.id}`}>View Writer Profile</Link>
                            </Button>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>

            {hasAccess && (
              <>
                <Separator className="my-12" />

                {/* Footer */}
                <footer className="text-center">
                  <Card className="inline-block">
                    <CardContent className="p-6">
                      <Link href={`/writer/${writer.id}`} className="flex items-center gap-4 hover:opacity-80 transition-opacity">
                        <Avatar className="h-14 w-14">
                          <AvatarImage src={writer.avatarUrl || undefined} alt={writer.displayName} />
                          <AvatarFallback className="bg-primary/10 text-primary text-lg">
                            {writer.displayName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-left">
                          <p className="font-semibold">{writer.displayName}</p>
                          {writer.bio && (
                            <p className="text-sm text-muted-foreground line-clamp-2 max-w-xs">
                              {writer.bio}
                            </p>
                          )}
                        </div>
                      </Link>
                    </CardContent>
                  </Card>
                </footer>
              </>
            )}
          </article>
        </div>
      </main>
    </div>
  );
}
