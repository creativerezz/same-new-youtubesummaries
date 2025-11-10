"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Search, Loader2, AlertCircle, Play } from "lucide-react";
import { searchYouTube } from "@/lib/api";

interface SearchResult {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  publishedAt: string;
  description: string;
}

interface YouTubeSearchProps {
  onVideoSelect: (videoId: string) => void;
}

export function YouTubeSearch({ onVideoSelect }: YouTubeSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError("Please enter a search query");
      return;
    }

    setLoading(true);
    setError("");
    setHasSearched(true);

    try {
      const searchResults = await searchYouTube(searchQuery, 12);
      setResults(searchResults);
      if (searchResults.length === 0) {
        setError("No results found. Try a different search term.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to search YouTube");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="w-full">
      {/* Search Input */}
      <div className="flex flex-col sm:flex-row gap-3 md:gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-4 md:left-6 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder="Search for YouTube videos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            className="h-12 md:h-14 pl-12 md:pl-14 pr-4 md:pr-6 border-2 border-rose-200 focus:border-rose-500 text-sm md:text-base"
          />
        </div>
        <Button
          onClick={handleSearch}
          disabled={loading}
          className="h-12 md:h-14 px-6 md:px-8 bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm md:text-base whitespace-nowrap min-w-[120px]"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Searching
            </>
          ) : (
            "Search"
          )}
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-lg mb-6">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Search Results */}
      {hasSearched && results.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">
            Found {results.length} videos
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((result) => (
              <Card
                key={result.videoId}
                className="overflow-hidden cursor-pointer hover:shadow-xl hover:shadow-rose-100 transition-all duration-200 hover:scale-[1.02] hover:border-rose-200 group border-2"
                onClick={() => onVideoSelect(result.videoId)}
              >
                <div className="relative">
                  <img
                    src={result.thumbnailUrl}
                    alt={result.title}
                    className="w-full aspect-video object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-rose-500 shadow-lg flex items-center justify-center transform scale-90 group-hover:scale-100 transition-transform">
                      <Play className="w-6 h-6 text-white fill-white ml-1" />
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-white">
                  <h4 className="font-semibold text-sm mb-2 line-clamp-2 group-hover:text-rose-600 transition-colors leading-tight">
                    {result.title}
                  </h4>
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <p className="font-medium text-gray-700">{result.channelTitle}</p>
                    <p>{formatDate(result.publishedAt)}</p>
                  </div>
                  {result.description && (
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                      {result.description}
                    </p>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* No Results State */}
      {hasSearched && !loading && results.length === 0 && !error && (
        <div className="text-center py-12 text-gray-500">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No videos found. Try a different search term.</p>
        </div>
      )}
    </div>
  );
}
