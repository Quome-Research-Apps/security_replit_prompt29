import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, Users, BookOpen, ArrowRight } from "lucide-react";
import type { WriterProfile } from "@shared/schema";

interface WriterWithStats extends WriterProfile {
  subscriberCount?: number;
  newsletterCount?: number;
}

export default function WritersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: writers, isLoading } = useQuery<WriterWithStats[]>({
    queryKey: ["/api/writers"],
  });

  const filteredWriters = writers?.filter((writer) =>
    writer.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    writer.bio?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-3xl md:text-4xl font-serif font-bold mb-4">
            Discover Writers
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Find your next favorite newsletter from our community of talented writers
          </p>
          
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search writers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-writers"
            />
          </div>
        </div>

        {/* Writers Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-16 w-16 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-32" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredWriters && filteredWriters.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWriters.map((writer) => (
              <Card key={writer.id} className="hover-elevate group">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={writer.avatarUrl || undefined} alt={writer.displayName} />
                      <AvatarFallback className="bg-primary/10 text-primary text-xl">
                        {writer.displayName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold truncate group-hover:text-primary transition-colors">
                        {writer.displayName}
                      </h3>
                      <Badge variant="secondary" className="mt-1">
                        ${writer.monthlyPrice}/month
                      </Badge>
                    </div>
                  </div>
                  
                  {writer.bio && (
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                      {writer.bio}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {writer.subscriberCount || 0} subscribers
                    </span>
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-4 w-4" />
                      {writer.newsletterCount || 0} issues
                    </span>
                  </div>
                  
                  <Button className="w-full" variant="outline" asChild data-testid={`button-view-${writer.id}`}>
                    <Link href={`/writer/${writer.id}`}>
                      View Profile
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No writers found</h3>
              <p className="text-muted-foreground">
                {searchQuery
                  ? "Try a different search term"
                  : "Be the first to start a newsletter!"}
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
