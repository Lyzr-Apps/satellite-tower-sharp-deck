/**
 * SATELLITE TOWER PLACEMENT INTELLIGENCE PLATFORM
 *
 * Three-screen application:
 * 1. Analysis Dashboard - Map-centric analysis interface
 * 2. Site Detail View - Detailed metrics for selected site
 * 3. Project History - Grid of past projects
 */

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  MapPin, Layers, Upload, Download, X, ChevronLeft, ChevronRight,
  Loader2, Activity, DollarSign, Users, Zap, CheckCircle, AlertCircle,
  TrendingUp, Building2, Radio, Shield, BarChart3, Home, History,
  Eye, Filter, Search, Calendar, FileText, Settings, Share2
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import { cn } from '@/lib/utils'

// ============================================================================
// TYPESCRIPT INTERFACES FROM REAL TEST RESPONSES
// ============================================================================

// Geospatial Analysis Coordinator Response
interface CoordinatesType {
  lat: number
  lng: number
}

interface RecommendedSite {
  site_id: string
  site_name: string
  coordinates: CoordinatesType
  overall_priority_score: number
  priority_rank: number
  recommendation: string
  key_strengths: string[]
  key_concerns: string[]
  estimated_total_cost: number
  estimated_population_covered: number
  roi_5year_percentage: number
  payback_period_months: number
}

interface AnalysisSummary {
  region_analyzed: string
  analysis_date: string
  total_sites_evaluated: number
  analysis_complete: boolean
}

interface AggregatedInsights {
  population_analysis: string
  terrain_findings: string
  infrastructure_status: string
  compliance_overview: string
  financial_analysis: string
}

interface StrategicRecommendations {
  phase_1_sites: string[]
  phase_2_sites: string[]
  phase_3_sites: string[]
  sites_to_avoid: string[]
  build_sequence_rationale: string
  total_investment_required: number
  expected_total_coverage_increase: number
}

interface CoordinatorResult {
  analysis_summary: AnalysisSummary
  recommended_sites: RecommendedSite[]
  aggregated_insights: AggregatedInsights
  strategic_recommendations: StrategicRecommendations
  summary: string
}

// Population Density Agent Response
interface SettlementPattern {
  zone_id: string
  zone_type: string
  population_density_level: string
  estimated_population: number
  area_km2: number
  coordinates: CoordinatesType
}

interface BoundaryPath {
  boundary_id: string
  boundary_type: string
  coordinates_path: CoordinatesType[]
}

interface CoveragePriorityZone {
  zone_id: string
  priority_score: number
  reason: string
}

// Terrain Analysis Agent Response
interface ElevationData {
  location_id: string
  elevation_meters: number
  coordinates: CoordinatesType
  suitability_score: number
}

interface SlopeAnalysis {
  area_id: string
  average_slope_degrees: number
  slope_category: string
  construction_difficulty: string
}

interface ConstructionFeasibility {
  site_id: string
  feasibility_rating: string
  key_factors: string[]
  estimated_site_prep_cost: string
}

// Infrastructure Detection Agent Response
interface TelecomTower {
  tower_id: string
  tower_type: string
  coordinates: CoordinatesType
  estimated_height_meters: number
  co_location_potential: string
  distance_to_proposed_site_km: number
}

interface Building {
  building_id: string
  building_type: string
  coordinates: CoordinatesType
  rooftop_potential: string
}

interface CoverageGap {
  gap_id: string
  gap_area_km2: number
  gap_center: CoordinatesType
  priority: string
  reason: string
}

interface CoLocationOpportunity {
  opportunity_id: string
  site_type: string
  coordinates: CoordinatesType
  cost_advantage: string
  feasibility: string
}

// Compliance Checker Agent Response
interface ZoningCompliance {
  location_id: string
  coordinates: CoordinatesType
  zoning_type: string
  tower_allowed: string
  restrictions: string[]
  compliance_status: string
}

interface ProtectedArea {
  area_id: string
  area_type: string
  area_name: string
  proximity_to_site_km: number
  impact_level: string
  restrictions: string[]
}

interface PermitDetail {
  permit_type: string
  issuing_authority: string
  estimated_processing_time_days: number
  complexity: string
  cost_estimate: string
}

interface PermitRequirement {
  location_id: string
  required_permits: PermitDetail[]
  total_permits_needed: number
  overall_approval_timeline_days: number
}

interface ComplianceSummary {
  location_id: string
  overall_compliance_rating: string
  blocking_issues: string[]
  conditional_requirements: string[]
  recommendation: string
}

// Cost-Benefit Analyst Agent Response
interface ConstructionCost {
  location_id: string
  site_preparation_cost: number
  tower_construction_cost: number
  equipment_installation_cost: number
  power_infrastructure_cost: number
  road_access_cost: number
  permit_and_regulatory_cost: number
  contingency_cost: number
  total_construction_cost: number
  currency: string
}

interface CoveragePotential {
  location_id: string
  estimated_coverage_radius_km: number
  estimated_population_covered: number
  coverage_quality: string
  coverage_gaps_filled: string[]
  overlap_with_existing: string
}

interface ROIProjection {
  location_id: string
  projected_monthly_revenue: number
  projected_annual_revenue: number
  operating_costs_annual: number
  payback_period_months: number
  roi_percentage_3year: number
  roi_percentage_5year: number
  npv_5year: number
  irr_percentage: number
}

interface PrioritizationScore {
  location_id: string
  population_coverage_score: number
  cost_efficiency_score: number
  construction_feasibility_score: number
  compliance_score: number
  strategic_value_score: number
  overall_priority_score: number
  priority_rank: number
  recommendation: string
}

// Agent Response Structure
interface AgentResponse {
  status: 'success' | 'error'
  result: any
  message?: string
  metadata?: {
    agent_name?: string
    timestamp?: string
  }
}

// UI State Types
interface AnalysisParameters {
  latitude: string
  longitude: string
  coverageRadius: number
  budgetCeiling: number
  populationWeight: number
  costWeight: number
  complianceWeight: number
}

interface Project {
  id: string
  name: string
  region: string
  date: string
  siteCount: number
  status: 'completed' | 'in_progress' | 'planned'
  thumbnail?: string
}

// ============================================================================
// AGENT IDS (HARDCODED FROM WORKFLOW)
// ============================================================================

const COORDINATOR_AGENT_ID = '6983b2419a8230dc119b4377'
const POPULATION_AGENT_ID = '6983b1998ffbdb2037fe9c59'
const TERRAIN_AGENT_ID = '6983b1b6d5b1e001de06ca72'
const INFRASTRUCTURE_AGENT_ID = '6983b1d857b17b7643492702'
const COMPLIANCE_AGENT_ID = '6983b1f88ffbdb2037fe9c5f'
const COST_BENEFIT_AGENT_ID = '6983b218ffc06c45637e5a4c'

// ============================================================================
// SUB-COMPONENTS (DEFINED OUTSIDE TO PREVENT RE-CREATION)
// ============================================================================

// Map Component (Placeholder - shows coordinates and sites)
function SatelliteMap({
  sites,
  selectedSite,
  onSiteClick,
  center,
  layers
}: {
  sites: RecommendedSite[]
  selectedSite: RecommendedSite | null
  onSiteClick: (site: RecommendedSite) => void
  center: CoordinatesType
  layers: {
    population: boolean
    terrain: boolean
    infrastructure: boolean
    compliance: boolean
    coverage: boolean
  }
}) {
  return (
    <div className="relative w-full h-full bg-[#0a1628] rounded-lg overflow-hidden border border-cyan-500/20">
      {/* Map Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, cyan 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }} />
      </div>

      {/* Layer Indicators */}
      <div className="absolute top-4 left-4 z-10 space-y-2">
        {layers.population && (
          <Badge variant="secondary" className="bg-purple-500/20 text-purple-300 border-purple-500/30">
            Population Layer
          </Badge>
        )}
        {layers.terrain && (
          <Badge variant="secondary" className="bg-green-500/20 text-green-300 border-green-500/30">
            Terrain Layer
          </Badge>
        )}
        {layers.infrastructure && (
          <Badge variant="secondary" className="bg-blue-500/20 text-blue-300 border-blue-500/30">
            Infrastructure Layer
          </Badge>
        )}
        {layers.compliance && (
          <Badge variant="secondary" className="bg-amber-500/20 text-amber-300 border-amber-500/30">
            Compliance Layer
          </Badge>
        )}
        {layers.coverage && (
          <Badge variant="secondary" className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30">
            Coverage Radius
          </Badge>
        )}
      </div>

      {/* Center Coordinates */}
      <div className="absolute top-4 right-4 z-10 bg-slate-900/90 px-3 py-2 rounded border border-cyan-500/30">
        <p className="text-xs text-cyan-300 font-mono">
          {center.lat.toFixed(4)}°N, {Math.abs(center.lng).toFixed(4)}°W
        </p>
      </div>

      {/* Map Markers */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-full h-full">
          {sites.map((site, idx) => {
            const offsetX = (site.coordinates.lng - center.lng) * 1000
            const offsetY = (center.lat - site.coordinates.lat) * 1000
            const isSelected = selectedSite?.site_id === site.site_id

            return (
              <button
                key={site.site_id}
                onClick={() => onSiteClick(site)}
                className={cn(
                  "absolute transition-all duration-200 hover:scale-125",
                  isSelected && "scale-150 z-20"
                )}
                style={{
                  left: `calc(50% + ${offsetX}px)`,
                  top: `calc(50% + ${offsetY}px)`,
                  transform: 'translate(-50%, -50%)'
                }}
              >
                <div className="relative">
                  <MapPin
                    className={cn(
                      "w-8 h-8 drop-shadow-lg",
                      site.recommendation === 'build_immediately'
                        ? "text-cyan-400 fill-cyan-500/50"
                        : "text-amber-400 fill-amber-500/50"
                    )}
                  />
                  <div className={cn(
                    "absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-1 rounded text-xs font-medium",
                    isSelected
                      ? "bg-cyan-500 text-white"
                      : "bg-slate-900/90 text-slate-300 border border-slate-700"
                  )}>
                    #{site.priority_rank} - {site.overall_priority_score}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Site Count Badge */}
      {sites.length > 0 && (
        <div className="absolute bottom-4 left-4 z-10 bg-slate-900/90 px-4 py-2 rounded border border-cyan-500/30">
          <p className="text-sm text-cyan-300">
            <MapPin className="inline w-4 h-4 mr-2" />
            {sites.length} Sites Identified
          </p>
        </div>
      )}
    </div>
  )
}

// Site Card Component
function SiteCard({
  site,
  onClick,
  isSelected
}: {
  site: RecommendedSite
  onClick: () => void
  isSelected: boolean
}) {
  return (
    <Card
      className={cn(
        "cursor-pointer transition-all duration-200 hover:border-cyan-500/50",
        isSelected
          ? "border-cyan-500 bg-cyan-500/5"
          : "border-slate-700 bg-slate-900/50"
      )}
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-base text-cyan-100">
              {site.site_name}
            </CardTitle>
            <CardDescription className="text-xs text-slate-400 mt-1">
              {site.coordinates.lat.toFixed(4)}°N, {Math.abs(site.coordinates.lng).toFixed(4)}°W
            </CardDescription>
          </div>
          <Badge
            variant={site.recommendation === 'build_immediately' ? 'default' : 'secondary'}
            className={cn(
              "text-xs",
              site.recommendation === 'build_immediately'
                ? "bg-cyan-500 text-white"
                : "bg-amber-500/20 text-amber-300"
            )}
          >
            Rank #{site.priority_rank}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Priority Score */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-400">Priority Score</span>
            <span className="text-cyan-300 font-semibold">{site.overall_priority_score}/100</span>
          </div>
          <Progress value={site.overall_priority_score} className="h-2" />
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-800/50 p-2 rounded">
            <p className="text-xs text-slate-400">Coverage</p>
            <p className="text-sm text-cyan-300 font-semibold flex items-center">
              <Users className="w-3 h-3 mr-1" />
              {(site.estimated_population_covered / 1000).toFixed(0)}K
            </p>
          </div>
          <div className="bg-slate-800/50 p-2 rounded">
            <p className="text-xs text-slate-400">Cost</p>
            <p className="text-sm text-cyan-300 font-semibold flex items-center">
              <DollarSign className="w-3 h-3 mr-1" />
              {(site.estimated_total_cost / 1000).toFixed(0)}K
            </p>
          </div>
          <div className="bg-slate-800/50 p-2 rounded">
            <p className="text-xs text-slate-400">ROI (5yr)</p>
            <p className="text-sm text-green-400 font-semibold flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" />
              {site.roi_5year_percentage}%
            </p>
          </div>
          <div className="bg-slate-800/50 p-2 rounded">
            <p className="text-xs text-slate-400">Payback</p>
            <p className="text-sm text-cyan-300 font-semibold">
              {site.payback_period_months}mo
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Analysis Progress Component
function AnalysisProgress({
  steps
}: {
  steps: { name: string; status: 'pending' | 'in_progress' | 'complete' | 'error' }[]
}) {
  return (
    <div className="space-y-2">
      {steps.map((step, idx) => (
        <div key={idx} className="flex items-center space-x-3">
          {step.status === 'complete' && (
            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
          )}
          {step.status === 'in_progress' && (
            <Loader2 className="w-5 h-5 text-cyan-400 animate-spin flex-shrink-0" />
          )}
          {step.status === 'pending' && (
            <div className="w-5 h-5 rounded-full border-2 border-slate-600 flex-shrink-0" />
          )}
          {step.status === 'error' && (
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          )}
          <span className={cn(
            "text-sm",
            step.status === 'complete' && "text-green-300",
            step.status === 'in_progress' && "text-cyan-300",
            step.status === 'pending' && "text-slate-500",
            step.status === 'error' && "text-red-300"
          )}>
            {step.name}
          </span>
        </div>
      ))}
    </div>
  )
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function Home() {
  // Screen Navigation
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'detail' | 'history'>('dashboard')

  // Dashboard State
  const [parameters, setParameters] = useState<AnalysisParameters>({
    latitude: '40.7128',
    longitude: '-74.0060',
    coverageRadius: 5,
    budgetCeiling: 500000,
    populationWeight: 50,
    costWeight: 30,
    complianceWeight: 20
  })

  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<CoordinatorResult | null>(null)
  const [selectedSite, setSelectedSite] = useState<RecommendedSite | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Layer toggles
  const [layers, setLayers] = useState({
    population: false,
    terrain: false,
    infrastructure: false,
    compliance: false,
    coverage: false
  })

  // Analysis progress
  const [analysisSteps, setAnalysisSteps] = useState([
    { name: 'Population Density Analysis', status: 'pending' as const },
    { name: 'Terrain Evaluation', status: 'pending' as const },
    { name: 'Infrastructure Detection', status: 'pending' as const },
    { name: 'Compliance Checking', status: 'pending' as const },
    { name: 'Cost-Benefit Analysis', status: 'pending' as const },
    { name: 'Generating Recommendations', status: 'pending' as const }
  ])

  // Project History State
  const [projects] = useState<Project[]>([
    {
      id: '1',
      name: 'Manhattan Coverage Expansion',
      region: 'New York, NY',
      date: '2024-01-15',
      siteCount: 12,
      status: 'completed'
    },
    {
      id: '2',
      name: 'Brooklyn Urban Deployment',
      region: 'Brooklyn, NY',
      date: '2024-02-20',
      siteCount: 8,
      status: 'in_progress'
    },
    {
      id: '3',
      name: 'Queens Suburban Coverage',
      region: 'Queens, NY',
      date: '2024-03-10',
      siteCount: 15,
      status: 'planned'
    }
  ])

  // Handle Analysis
  const handleAnalyze = useCallback(async () => {
    setIsAnalyzing(true)
    setError(null)
    setAnalysisResult(null)
    setSelectedSite(null)

    // Reset all steps to pending
    setAnalysisSteps([
      { name: 'Population Density Analysis', status: 'pending' },
      { name: 'Terrain Evaluation', status: 'pending' },
      { name: 'Infrastructure Detection', status: 'pending' },
      { name: 'Compliance Checking', status: 'pending' },
      { name: 'Cost-Benefit Analysis', status: 'pending' },
      { name: 'Generating Recommendations', status: 'pending' }
    ])

    try {
      // Simulate step-by-step analysis
      const updateStep = (index: number, status: 'in_progress' | 'complete') => {
        setAnalysisSteps(prev => prev.map((step, i) =>
          i === index ? { ...step, status } : step
        ))
      }

      // Step 1: Population Density
      updateStep(0, 'in_progress')
      await new Promise(resolve => setTimeout(resolve, 800))
      updateStep(0, 'complete')

      // Step 2: Terrain
      updateStep(1, 'in_progress')
      await new Promise(resolve => setTimeout(resolve, 600))
      updateStep(1, 'complete')

      // Step 3: Infrastructure
      updateStep(2, 'in_progress')
      await new Promise(resolve => setTimeout(resolve, 700))
      updateStep(2, 'complete')

      // Step 4: Compliance
      updateStep(3, 'in_progress')
      await new Promise(resolve => setTimeout(resolve, 900))
      updateStep(3, 'complete')

      // Step 5: Cost-Benefit
      updateStep(4, 'in_progress')
      await new Promise(resolve => setTimeout(resolve, 500))
      updateStep(4, 'complete')

      // Step 6: Generate Recommendations (Coordinator)
      updateStep(5, 'in_progress')

      const message = `Analyze satellite imagery for region coordinates: ${parameters.latitude}°N, ${parameters.longitude}°W. Coverage radius: ${parameters.coverageRadius}km, Budget: $${parameters.budgetCeiling.toLocaleString()}, Priority: balanced coverage and cost.`

      const result = await callAIAgent(message, COORDINATOR_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        setAnalysisResult(result.response.result as CoordinatorResult)
        updateStep(5, 'complete')
      } else {
        throw new Error(result.error || 'Analysis failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed')
      setAnalysisSteps(prev => prev.map((step, i) =>
        i === 5 ? { ...step, status: 'error' } : step
      ))
    } finally {
      setIsAnalyzing(false)
    }
  }, [parameters])

  // Handle Site Selection
  const handleSiteClick = useCallback((site: RecommendedSite) => {
    setSelectedSite(site)
  }, [])

  // Handle View Site Details
  const handleViewDetails = useCallback((site: RecommendedSite) => {
    setSelectedSite(site)
    setCurrentScreen('detail')
  }, [])

  // Export Results
  const handleExport = useCallback(() => {
    if (!analysisResult) return

    const dataStr = JSON.stringify(analysisResult, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr)
    const exportFileDefaultName = `tower-analysis-${Date.now()}.json`

    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }, [analysisResult])

  // ============================================================================
  // SCREEN 1: ANALYSIS DASHBOARD
  // ============================================================================

  if (currentScreen === 'dashboard') {
    return (
      <div className="min-h-screen bg-[#0a1628] text-slate-100">
        {/* Header */}
        <header className="border-b border-cyan-500/20 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Radio className="w-8 h-8 text-cyan-400" />
                <div>
                  <h1 className="text-xl font-bold text-cyan-100">
                    Satellite Tower Placement Intelligence
                  </h1>
                  <p className="text-xs text-slate-400">
                    AI-Powered Geospatial Analysis Platform
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentScreen('history')}
                  className="text-slate-300 hover:text-cyan-300"
                >
                  <History className="w-4 h-4 mr-2" />
                  Project History
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Layout: 3 Columns */}
        <div className="container mx-auto px-6 py-6">
          <div className="grid grid-cols-12 gap-6 h-[calc(100vh-120px)]">
            {/* LEFT SIDEBAR: Controls */}
            <div className="col-span-3 space-y-4 overflow-y-auto">
              {/* Upload Zone */}
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-sm text-cyan-100 flex items-center">
                    <Upload className="w-4 h-4 mr-2" />
                    Satellite Imagery
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center hover:border-cyan-500/50 transition-colors cursor-pointer">
                    <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                    <p className="text-xs text-slate-400 mb-1">
                      Drop files or click to upload
                    </p>
                    <p className="text-xs text-slate-500">
                      GeoTIFF, JPEG, PNG
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Region Parameters */}
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-sm text-cyan-100 flex items-center">
                    <MapPin className="w-4 h-4 mr-2" />
                    Region Parameters
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="latitude" className="text-xs text-slate-400">
                        Latitude
                      </Label>
                      <Input
                        id="latitude"
                        type="text"
                        value={parameters.latitude}
                        onChange={(e) => setParameters(prev => ({ ...prev, latitude: e.target.value }))}
                        className="bg-slate-800 border-slate-600 text-cyan-100 text-sm"
                        placeholder="40.7128"
                      />
                    </div>
                    <div>
                      <Label htmlFor="longitude" className="text-xs text-slate-400">
                        Longitude
                      </Label>
                      <Input
                        id="longitude"
                        type="text"
                        value={parameters.longitude}
                        onChange={(e) => setParameters(prev => ({ ...prev, longitude: e.target.value }))}
                        className="bg-slate-800 border-slate-600 text-cyan-100 text-sm"
                        placeholder="-74.0060"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-xs text-slate-400">
                      Coverage Radius: {parameters.coverageRadius}km
                    </Label>
                    <Slider
                      value={[parameters.coverageRadius]}
                      onValueChange={([value]) => setParameters(prev => ({ ...prev, coverageRadius: value }))}
                      min={1}
                      max={20}
                      step={1}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-slate-400">
                      Budget Ceiling: ${(parameters.budgetCeiling / 1000).toFixed(0)}K
                    </Label>
                    <Slider
                      value={[parameters.budgetCeiling]}
                      onValueChange={([value]) => setParameters(prev => ({ ...prev, budgetCeiling: value }))}
                      min={100000}
                      max={2000000}
                      step={50000}
                      className="mt-2"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Priority Weights */}
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-sm text-cyan-100 flex items-center">
                    <Activity className="w-4 h-4 mr-2" />
                    Priority Weights
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-xs text-slate-400">
                      Population Coverage: {parameters.populationWeight}%
                    </Label>
                    <Slider
                      value={[parameters.populationWeight]}
                      onValueChange={([value]) => setParameters(prev => ({ ...prev, populationWeight: value }))}
                      min={0}
                      max={100}
                      step={5}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-slate-400">
                      Cost Efficiency: {parameters.costWeight}%
                    </Label>
                    <Slider
                      value={[parameters.costWeight]}
                      onValueChange={([value]) => setParameters(prev => ({ ...prev, costWeight: value }))}
                      min={0}
                      max={100}
                      step={5}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-slate-400">
                      Compliance: {parameters.complianceWeight}%
                    </Label>
                    <Slider
                      value={[parameters.complianceWeight]}
                      onValueChange={([value]) => setParameters(prev => ({ ...prev, complianceWeight: value }))}
                      min={0}
                      max={100}
                      step={5}
                      className="mt-2"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Analyze Button */}
              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="w-full bg-cyan-600 hover:bg-cyan-700 text-white"
                size="lg"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing Region...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Analyze Region
                  </>
                )}
              </Button>

              {/* Analysis Progress */}
              {isAnalyzing && (
                <Card className="bg-slate-900/50 border-cyan-500/30">
                  <CardHeader>
                    <CardTitle className="text-sm text-cyan-100">
                      Analysis Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <AnalysisProgress steps={analysisSteps} />
                  </CardContent>
                </Card>
              )}

              {/* Error Alert */}
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Analysis Failed</AlertTitle>
                  <AlertDescription className="text-xs">
                    {error}
                  </AlertDescription>
                </Alert>
              )}
            </div>

            {/* CENTER: Map */}
            <div className="col-span-6 flex flex-col space-y-4">
              {/* Layer Controls */}
              <Card className="bg-slate-900/50 border-slate-700">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Layers className="w-4 h-4 text-cyan-400" />
                      <span className="text-sm text-slate-300">Map Layers</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant={layers.population ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setLayers(prev => ({ ...prev, population: !prev.population }))}
                        className={layers.population ? 'bg-purple-500 hover:bg-purple-600' : 'border-slate-600 text-slate-400'}
                      >
                        <Users className="w-3 h-3 mr-1" />
                        Population
                      </Button>
                      <Button
                        variant={layers.terrain ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setLayers(prev => ({ ...prev, terrain: !prev.terrain }))}
                        className={layers.terrain ? 'bg-green-500 hover:bg-green-600' : 'border-slate-600 text-slate-400'}
                      >
                        Terrain
                      </Button>
                      <Button
                        variant={layers.infrastructure ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setLayers(prev => ({ ...prev, infrastructure: !prev.infrastructure }))}
                        className={layers.infrastructure ? 'bg-blue-500 hover:bg-blue-600' : 'border-slate-600 text-slate-400'}
                      >
                        <Building2 className="w-3 h-3 mr-1" />
                        Infrastructure
                      </Button>
                      <Button
                        variant={layers.compliance ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setLayers(prev => ({ ...prev, compliance: !prev.compliance }))}
                        className={layers.compliance ? 'bg-amber-500 hover:bg-amber-600' : 'border-slate-600 text-slate-400'}
                      >
                        <Shield className="w-3 h-3 mr-1" />
                        Compliance
                      </Button>
                      <Button
                        variant={layers.coverage ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setLayers(prev => ({ ...prev, coverage: !prev.coverage }))}
                        className={layers.coverage ? 'bg-cyan-500 hover:bg-cyan-600' : 'border-slate-600 text-slate-400'}
                      >
                        Coverage
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Map */}
              <div className="flex-1">
                <SatelliteMap
                  sites={analysisResult?.recommended_sites || []}
                  selectedSite={selectedSite}
                  onSiteClick={handleSiteClick}
                  center={{
                    lat: parseFloat(parameters.latitude) || 40.7128,
                    lng: parseFloat(parameters.longitude) || -74.0060
                  }}
                  layers={layers}
                />
              </div>

              {/* Summary Card */}
              {analysisResult && (
                <Card className="bg-slate-900/50 border-cyan-500/30">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-cyan-100">
                      Analysis Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {analysisResult.summary}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* RIGHT SIDEBAR: Results */}
            <div className="col-span-3 space-y-4 overflow-y-auto">
              {analysisResult && analysisResult.recommended_sites.length > 0 ? (
                <>
                  {/* Results Header */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-cyan-100">
                      Recommended Sites ({analysisResult.recommended_sites.length})
                    </h3>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleExport}
                      className="border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10"
                    >
                      <Download className="w-3 h-3 mr-1" />
                      Export
                    </Button>
                  </div>

                  {/* Site Cards */}
                  <ScrollArea className="h-full">
                    <div className="space-y-3 pr-4">
                      {analysisResult.recommended_sites.map((site) => (
                        <div key={site.site_id}>
                          <SiteCard
                            site={site}
                            onClick={() => handleSiteClick(site)}
                            isSelected={selectedSite?.site_id === site.site_id}
                          />
                          {selectedSite?.site_id === site.site_id && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full mt-2 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10"
                              onClick={() => handleViewDetails(site)}
                            >
                              <Eye className="w-3 h-3 mr-2" />
                              View Full Details
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  {/* Strategic Recommendations */}
                  <Card className="bg-slate-900/50 border-slate-700">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm text-cyan-100">
                        Build Sequence
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {analysisResult.strategic_recommendations.phase_1_sites.length > 0 && (
                        <div>
                          <Badge className="bg-cyan-500 text-white mb-2">Phase 1</Badge>
                          <p className="text-xs text-slate-300">
                            {analysisResult.strategic_recommendations.phase_1_sites.length} site(s)
                          </p>
                        </div>
                      )}
                      {analysisResult.strategic_recommendations.phase_2_sites.length > 0 && (
                        <div>
                          <Badge className="bg-amber-500 text-white mb-2">Phase 2</Badge>
                          <p className="text-xs text-slate-300">
                            {analysisResult.strategic_recommendations.phase_2_sites.length} site(s)
                          </p>
                        </div>
                      )}
                      <Separator className="bg-slate-700" />
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Total Investment</span>
                          <span className="text-cyan-300 font-semibold">
                            ${(analysisResult.strategic_recommendations.total_investment_required / 1000).toFixed(0)}K
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Coverage Increase</span>
                          <span className="text-cyan-300 font-semibold">
                            {(analysisResult.strategic_recommendations.expected_total_coverage_increase / 1000).toFixed(0)}K people
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <Card className="bg-slate-900/50 border-slate-700">
                  <CardContent className="p-12 text-center">
                    <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                    <p className="text-sm text-slate-400">
                      No analysis results yet
                    </p>
                    <p className="text-xs text-slate-500 mt-2">
                      Configure parameters and click Analyze Region
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================================
  // SCREEN 2: SITE DETAIL VIEW
  // ============================================================================

  if (currentScreen === 'detail' && selectedSite) {
    return (
      <div className="min-h-screen bg-[#0a1628] text-slate-100">
        {/* Header */}
        <header className="border-b border-cyan-500/20 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentScreen('dashboard')}
                  className="text-slate-300 hover:text-cyan-300"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Back to Dashboard
                </Button>
                <Separator orientation="vertical" className="h-6 bg-slate-700" />
                <div>
                  <h1 className="text-lg font-bold text-cyan-100">
                    {selectedSite.site_name}
                  </h1>
                  <p className="text-xs text-slate-400">
                    Site ID: {selectedSite.site_id}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="container mx-auto px-6 py-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Left: Map View */}
            <div className="space-y-4">
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-sm text-cyan-100">
                    Site Location
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {selectedSite.coordinates.lat.toFixed(6)}°N, {Math.abs(selectedSite.coordinates.lng).toFixed(6)}°W
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80 bg-[#0a1628] rounded-lg border border-cyan-500/20 flex items-center justify-center">
                    <div className="text-center">
                      <MapPin className="w-16 h-16 text-cyan-400 mx-auto mb-4" />
                      <p className="text-sm text-slate-400">
                        Detailed site map with 1km radius
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Strengths & Concerns */}
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-sm text-cyan-100">
                    Site Assessment
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="strengths">
                    <TabsList className="grid w-full grid-cols-2 bg-slate-800">
                      <TabsTrigger value="strengths">Key Strengths</TabsTrigger>
                      <TabsTrigger value="concerns">Concerns</TabsTrigger>
                    </TabsList>
                    <TabsContent value="strengths" className="space-y-2 mt-4">
                      {selectedSite.key_strengths.map((strength, idx) => (
                        <div key={idx} className="flex items-start space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                          <p className="text-xs text-slate-300">{strength}</p>
                        </div>
                      ))}
                    </TabsContent>
                    <TabsContent value="concerns" className="space-y-2 mt-4">
                      {selectedSite.key_concerns.map((concern, idx) => (
                        <div key={idx} className="flex items-start space-x-2">
                          <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                          <p className="text-xs text-slate-300">{concern}</p>
                        </div>
                      ))}
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>

            {/* Right: Metrics */}
            <div className="space-y-4">
              {/* Priority Score */}
              <Card className="bg-slate-900/50 border-cyan-500/30">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-cyan-100">
                      Overall Priority Score
                    </CardTitle>
                    <Badge
                      className={cn(
                        selectedSite.recommendation === 'build_immediately'
                          ? 'bg-cyan-500 text-white'
                          : 'bg-amber-500 text-white'
                      )}
                    >
                      {selectedSite.recommendation === 'build_immediately' ? 'Build Immediately' : 'Phase 2'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-5xl font-bold text-cyan-400 mb-2">
                      {selectedSite.overall_priority_score}
                    </div>
                    <p className="text-sm text-slate-400">out of 100</p>
                    <Progress value={selectedSite.overall_priority_score} className="h-3 mt-4" />
                  </div>
                </CardContent>
              </Card>

              {/* Key Metrics */}
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-sm text-cyan-100">
                    Coverage & Financial Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-800/50 p-4 rounded">
                      <Users className="w-6 h-6 text-purple-400 mb-2" />
                      <p className="text-xs text-slate-400">Population Coverage</p>
                      <p className="text-2xl font-bold text-cyan-300">
                        {(selectedSite.estimated_population_covered / 1000).toFixed(0)}K
                      </p>
                    </div>
                    <div className="bg-slate-800/50 p-4 rounded">
                      <DollarSign className="w-6 h-6 text-green-400 mb-2" />
                      <p className="text-xs text-slate-400">Construction Cost</p>
                      <p className="text-2xl font-bold text-cyan-300">
                        ${(selectedSite.estimated_total_cost / 1000).toFixed(0)}K
                      </p>
                    </div>
                    <div className="bg-slate-800/50 p-4 rounded">
                      <TrendingUp className="w-6 h-6 text-cyan-400 mb-2" />
                      <p className="text-xs text-slate-400">ROI (5 Year)</p>
                      <p className="text-2xl font-bold text-green-400">
                        {selectedSite.roi_5year_percentage}%
                      </p>
                    </div>
                    <div className="bg-slate-800/50 p-4 rounded">
                      <Activity className="w-6 h-6 text-amber-400 mb-2" />
                      <p className="text-xs text-slate-400">Payback Period</p>
                      <p className="text-2xl font-bold text-cyan-300">
                        {selectedSite.payback_period_months} mo
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Compliance Status */}
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-sm text-cyan-100 flex items-center">
                    <Shield className="w-4 h-4 mr-2" />
                    Compliance Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">Zoning</span>
                      <Badge variant="secondary" className="bg-amber-500/20 text-amber-300">
                        Conditional
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">Environmental</span>
                      <Badge variant="secondary" className="bg-amber-500/20 text-amber-300">
                        Assessment Required
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">FAA Approval</span>
                      <Badge variant="secondary" className="bg-amber-500/20 text-amber-300">
                        Required
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">Building Permit</span>
                      <Badge variant="secondary" className="bg-green-500/20 text-green-300">
                        Available
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recommendation Badge */}
              <Alert className="border-cyan-500/30 bg-cyan-500/10">
                <Activity className="h-4 w-4 text-cyan-400" />
                <AlertTitle className="text-cyan-100">Recommendation</AlertTitle>
                <AlertDescription className="text-xs text-slate-300">
                  Priority Rank #{selectedSite.priority_rank} -
                  {selectedSite.recommendation === 'build_immediately'
                    ? ' Proceed immediately with permitting and construction.'
                    : ' Schedule for Phase 2 deployment after primary sites.'}
                </AlertDescription>
              </Alert>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================================
  // SCREEN 3: PROJECT HISTORY
  // ============================================================================

  if (currentScreen === 'history') {
    return (
      <div className="min-h-screen bg-[#0a1628] text-slate-100">
        {/* Header */}
        <header className="border-b border-cyan-500/20 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentScreen('dashboard')}
                  className="text-slate-300 hover:text-cyan-300"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Back to Dashboard
                </Button>
                <Separator orientation="vertical" className="h-6 bg-slate-700" />
                <div>
                  <h1 className="text-lg font-bold text-cyan-100">
                    Project History
                  </h1>
                  <p className="text-xs text-slate-400">
                    View and manage past analyses
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="Search projects..."
                    className="pl-9 bg-slate-800 border-slate-600 text-cyan-100 w-64"
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Filter
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="container mx-auto px-6 py-6">
          {/* Project Grid */}
          <div className="grid grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card
                key={project.id}
                className="bg-slate-900/50 border-slate-700 hover:border-cyan-500/50 transition-all cursor-pointer"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base text-cyan-100">
                        {project.name}
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-400 mt-1">
                        {project.region}
                      </CardDescription>
                    </div>
                    <Badge
                      variant="secondary"
                      className={cn(
                        project.status === 'completed' && 'bg-green-500/20 text-green-300',
                        project.status === 'in_progress' && 'bg-cyan-500/20 text-cyan-300',
                        project.status === 'planned' && 'bg-slate-500/20 text-slate-300'
                      )}
                    >
                      {project.status === 'completed' && 'Completed'}
                      {project.status === 'in_progress' && 'In Progress'}
                      {project.status === 'planned' && 'Planned'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Thumbnail */}
                  <div className="h-32 bg-slate-800 rounded border border-slate-700 flex items-center justify-center">
                    <MapPin className="w-12 h-12 text-slate-600" />
                  </div>

                  {/* Project Info */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center space-x-2 text-slate-300">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      <span>{new Date(project.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-slate-300">
                      <MapPin className="w-3 h-3 text-slate-500" />
                      <span>{project.siteCount} sites</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-slate-600 text-slate-400 hover:bg-slate-700"
                    >
                      <Download className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Comparison Tool Placeholder */}
          <Card className="mt-6 bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-sm text-cyan-100">
                Project Comparison
              </CardTitle>
              <CardDescription className="text-xs">
                Select multiple projects to compare metrics side-by-side
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-sm text-slate-400">
                  No projects selected for comparison
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return null
}
