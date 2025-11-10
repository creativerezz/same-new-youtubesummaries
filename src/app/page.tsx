"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, Check, Shield, Lock, Menu, X, Loader2, AlertCircle, Link2, Search } from "lucide-react";
import { useState } from "react";
import { getTranscript, extractVideoId } from "@/lib/api";
import { TranscriptViewer } from "@/components/TranscriptViewer";
import { YouTubeSearch } from "@/components/YouTubeSearch";

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [transcript, setTranscript] = useState<Array<{ text: string; start: number; duration: number }> | null>(null);
  const [currentVideoId, setCurrentVideoId] = useState("");

  const handleExtractTranscript = async () => {
    if (!videoUrl.trim()) {
      setError("Please enter a YouTube URL or video ID");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const videoId = extractVideoId(videoUrl);
      const result = await getTranscript(videoId, "en", "json");
      // Ensure we got an array (json format), not a string
      if (Array.isArray(result)) {
        setTranscript(result);
        setCurrentVideoId(videoId);
      } else {
        setError("Unexpected response format from API");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract transcript");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b sticky top-0 bg-white z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg" />
            <span className="font-semibold text-xl">YouTubeSummaries</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#pricing" className="text-sm hover:text-rose-600 transition-colors">Pricing</a>
            <a href="#api" className="text-sm hover:text-rose-600 transition-colors">API</a>
            <a href="#bulk" className="text-sm hover:text-rose-600 transition-colors">Bulk</a>
            <a href="#support" className="text-sm hover:text-rose-600 transition-colors">Support</a>
            <a href="#account" className="text-sm hover:text-rose-600 flex items-center gap-2 transition-colors">
              <span>My Account</span>
            </a>
          </nav>
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t">
            <nav className="flex flex-col p-6 gap-4">
              <a href="#pricing" className="text-sm hover:text-rose-600 transition-colors">Pricing</a>
              <a href="#api" className="text-sm hover:text-rose-600 transition-colors">API</a>
              <a href="#bulk" className="text-sm hover:text-rose-600 transition-colors">Bulk</a>
              <a href="#support" className="text-sm hover:text-rose-600 transition-colors">Support</a>
              <a href="#account" className="text-sm hover:text-rose-600 transition-colors">My Account</a>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-12 md:py-24">
        <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
          <div>
            {/* Rating */}
            <div className="flex flex-wrap items-center gap-2 mb-6 md:mb-8">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 md:w-5 md:h-5 fill-rose-500 text-rose-500" />
                ))}
              </div>
              <span className="font-semibold text-sm md:text-base">Rated 4.6 out of 5</span>
              <span className="text-gray-500 text-sm">(Based on 16,756 reviews)</span>
            </div>

            {/* Heading */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 leading-tight">
              Turn YouTube Videos
              <br />
              into Transcripts
              <br />
              <span className="text-rose-500">Instantly</span>
            </h1>

            {/* Subheading */}
            <p className="text-base md:text-lg text-gray-600 mb-6 md:mb-8 leading-relaxed">
              Easily convert a YouTube video to transcript, copy and download
              the generated YouTube transcript in one click. Get started for
              free with 25 tokens.
            </p>

            {/* Input Tabs */}
            <Tabs defaultValue="url" className="mb-6">
              <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
                <TabsTrigger value="url" className="flex items-center gap-2">
                  <Link2 className="w-4 h-4" />
                  Paste URL
                </TabsTrigger>
                <TabsTrigger value="search" className="flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  Search Videos
                </TabsTrigger>
              </TabsList>

              <TabsContent value="url" className="mt-0">
                <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                  <Input
                    placeholder="Paste your Youtube video link here"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleExtractTranscript();
                      }
                    }}
                    className="flex-1 h-12 md:h-14 px-4 md:px-6 border-2 border-rose-200 focus:border-rose-500 text-sm md:text-base"
                  />
                  <Button
                    onClick={handleExtractTranscript}
                    disabled={loading}
                    className="h-12 md:h-14 px-6 md:px-8 bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm md:text-base whitespace-nowrap"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      "Extract transcript"
                    )}
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="search" className="mt-0">
                <YouTubeSearch
                  onVideoSelect={async (videoId) => {
                    setVideoUrl(videoId);
                    setLoading(true);
                    setError("");

                    try {
                      const result = await getTranscript(videoId, "en", "json");
                      if (Array.isArray(result)) {
                        setTranscript(result);
                        setCurrentVideoId(videoId);
                      } else {
                        setError("Unexpected response format from API");
                      }
                    } catch (err) {
                      setError(err instanceof Error ? err.message : "Failed to extract transcript");
                    } finally {
                      setLoading(false);
                    }
                  }}
                />
              </TabsContent>
            </Tabs>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Quick Links */}
            <div className="flex flex-wrap gap-4 mb-6 md:mb-8">
              <button className="text-sm font-medium hover:text-rose-600 transition-colors">
                Extract in Bulk/Channel →
              </button>
              <button className="text-sm font-medium hover:text-rose-600 transition-colors">
                YouTube Transcript API →
              </button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center gap-4 md:gap-6 text-xs md:text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>Scamadviser Verified</span>
              </div>
              <div className="flex items-center gap-2">
                <span>Trusted by 1.3M+ users worldwide</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <span>SSL encrypted</span>
              </div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative order-first lg:order-last">
            <div className="aspect-[4/3] bg-gradient-to-br from-purple-400 via-pink-400 to-rose-400 rounded-2xl overflow-hidden shadow-lg">
              <img
                src="https://ext.same-assets.com/854737373/917197201.jpeg"
                alt="Person with microphone"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl">
            <p className="text-sm text-gray-500 mb-2">About</p>
            <h2 className="text-3xl font-bold mb-4">
              Simplifying YouTube Transcripts for Creators and Professionals
            </h2>
            <p className="text-gray-600 text-lg">
              We believe YouTube transcripts should be easy to access,
              repurpose, and share. That's why we created a simple, reliable
              tool to extract YouTube transcripts free and hassle-free.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-sm text-gray-500 mb-2">Features</p>
            <h2 className="text-3xl md:text-4xl font-bold">
              Everything You Need to Turn YouTube Videos into Actionable
              Content
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Free Extraction",
                description:
                  "Easily extract up to 25 YouTube transcripts at no cost, no sign-ups, just quick and simple access to your video content.",
              },
              {
                title: "Fast and Reliable",
                description:
                  "Get accurate transcripts in seconds. Our tool delivers fast, reliable results so you can move from video to text without any hassle.",
              },
              {
                title: "Summarize with AI",
                description:
                  "Turn long YouTube transcripts into clear, concise summaries instantly with AI—perfect for creating quick notes, blogs, or social posts.",
              },
              {
                title: "Works on Any Public Video",
                description:
                  "Easily extract transcripts from any publicly available YouTube video, no matter the channel or topic.",
              },
              {
                title: "Easy Copy & Download",
                description:
                  "Quickly copy or download your YouTube transcript with one click—making it simple to save, share, or repurpose your content anytime.",
              },
              {
                title: "Clean, Organized Output",
                description:
                  "Get neatly formatted transcripts that are easy to read, edit, or repurpose into other content.",
              },
            ].map((feature, i) => (
              <Card key={i} className="p-6 border-2 hover:border-rose-200 transition-colors">
                <h3 className="font-semibold text-xl mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-sm text-gray-500 mb-2">Use Cases</p>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              See how different professionals leverage YouTube transcripts
            </h2>
            <p className="text-gray-600 max-w-3xl mx-auto">
              We help different professionals save time, create new content,
              improve accessibility, and streamline their workflows.
            </p>
          </div>

          <Tabs defaultValue="marketers" className="max-w-4xl mx-auto">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 mb-8">
              <TabsTrigger value="marketers">For Marketers</TabsTrigger>
              <TabsTrigger value="creators">For Creators</TabsTrigger>
              <TabsTrigger value="journalists">For Journalists</TabsTrigger>
              <TabsTrigger value="researchers">For Researchers</TabsTrigger>
            </TabsList>

            <TabsContent value="marketers" className="bg-white rounded-lg p-8">
              <h3 className="text-xl font-semibold mb-4">
                For Marketers & Businesses
              </h3>
              <p className="text-gray-600 mb-6">
                Analyze competitor content and extract insights from industry
                thought leaders for market research.
              </p>
              <ul className="space-y-3">
                {[
                  "Extract insights from competitor videos",
                  "Identify emerging trends and topics",
                  "Extract customer pain points and language",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </TabsContent>

            <TabsContent value="creators" className="bg-white rounded-lg p-8">
              <h3 className="text-xl font-semibold mb-4">
                For Content Creators & Podcasters
              </h3>
              <p className="text-gray-600 mb-6">
                Repurpose your video content into blog posts, social media
                content, and more.
              </p>
              <ul className="space-y-3">
                {[
                  "Turn videos into blog posts",
                  "Create social media snippets",
                  "Generate video descriptions",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </TabsContent>

            <TabsContent value="journalists" className="bg-white rounded-lg p-8">
              <h3 className="text-xl font-semibold mb-4">
                For Journalists & Writers
              </h3>
              <p className="text-gray-600 mb-6">
                Extract quotes and references from interviews and video content.
              </p>
              <ul className="space-y-3">
                {[
                  "Extract accurate quotes",
                  "Research background information",
                  "Verify facts and statements",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </TabsContent>

            <TabsContent value="researchers" className="bg-white rounded-lg p-8">
              <h3 className="text-xl font-semibold mb-4">
                For Researchers & Students
              </h3>
              <p className="text-gray-600 mb-6">
                Take notes from educational videos and create study materials.
              </p>
              <ul className="space-y-3">
                {[
                  "Create study notes from lectures",
                  "Extract key concepts",
                  "Build reference libraries",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-sm text-gray-500 mb-2">Testimonials</p>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Don't take our word for it, here's what our users say
            </h2>
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-rose-500 text-rose-500" />
                ))}
              </div>
              <span className="font-semibold">Rated 4.6 out of 5 stars</span>
            </div>
            <p className="text-gray-600">Based on 16,756 reviews</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              {
                name: "Ovidiu",
                role: "Waiter & AI Enthusiast",
                text: "You created a great tool that allows me to get the transcripts of any YouTube video. It's a great feature, and it's so easy to use because of the friendly user experience. Thank you!",
              },
              {
                name: "David Ezefuna",
                role: "Professional",
                text: "How easy it makes working with other tools, it's speed and it's efficiency. The interface is well coded and visually appealing. This is an incredible tool and time saver!",
              },
              {
                name: "Roshelle",
                role: "Customer Service Representative",
                text: "I love the fast transcription for my OJT needs and purposes, especially for online class. It helps me reduce tasks with the automated transcriptions.",
              },
              {
                name: "Bishal Bordoloi",
                role: "Science Educator",
                text: "Its easy to use and very user friendly. Even the free plan is outstanding and I'm soon going to buy the premium version.",
              },
              {
                name: "Don Evelyn",
                role: "Script Writer & Film Producer",
                text: "Timely transcript generation, easily downloadable and the fact that I can toggle remove timestamps it really made my work very easy.",
              },
              {
                name: "Jorge A. Villa",
                role: "English Teacher & Programmer",
                text: "That is free! I had a class to prepare and other pages started to ask me money but it's my first job after a lot of time. Thank you!",
              },
            ].map((testimonial, i) => (
              <Card key={i} className="p-6 border-2">
                <div className="flex mb-2">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-rose-500 text-rose-500" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4">{testimonial.text}</p>
                <div>
                  <p className="font-semibold">{testimonial.name}</p>
                  <p className="text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-6">
          <div className="text-center text-gray-600 text-sm">
            <p>© 2024 YouTubeSummaries. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Transcript Viewer Dialog */}
      {transcript && currentVideoId && (
        <TranscriptViewer
          videoId={currentVideoId}
          transcript={transcript}
          onClose={() => {
            setTranscript(null);
            setCurrentVideoId("");
            setVideoUrl("");
          }}
        />
      )}
    </div>
  );
}
