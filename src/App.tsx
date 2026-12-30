import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { BrowserRouter, Route, Routes } from "react-router-dom"
import { AuthProvider } from "@/components/AuthProvider"
import EpisodePage from "@/pages/EpisodePage"
import HomePage from "@/pages/HomePage"
import LandingPage from "@/pages/LandingPage"
import LibraryPage from "@/pages/LibraryPage"
import MoviePage from "@/pages/MoviePage"
import OnboardingPage from "@/pages/OnboardingPage"
import ReleasesPage from "@/pages/ReleasesPage"
import SeasonPage from "@/pages/SeasonPage"
import SeriesPage from "@/pages/SeriesPage"

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/accueil" element={<HomePage />} />
            <Route path="/sorties" element={<ReleasesPage />} />
            <Route path="/bibliotheque" element={<LibraryPage />} />
            <Route path="/films/:id" element={<MoviePage />} />
            <Route path="/series/:id" element={<SeriesPage />} />
            <Route path="/series/:id/saisons/:season" element={<SeasonPage />} />
            <Route
              path="/series/:id/saisons/:season/episodes/:episode"
              element={<EpisodePage />}
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}
