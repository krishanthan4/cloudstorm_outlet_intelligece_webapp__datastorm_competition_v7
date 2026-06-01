"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MapPin, TrendingUp, Cpu, Activity, Info, Loader2, DollarSign, Target, BarChart2, Zap } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard() {
  const [outlets, setOutlets] = useState<any[]>([]);
  const [selectedOutlet, setSelectedOutlet] = useState<any>(null);
  const [xaiResponse, setXaiResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [xaiLoading, setXaiLoading] = useState(false);

  useEffect(() => {
    fetch("http://localhost:8000/api/outlets/?limit=600")
      .then(res => res.json())
      .then(data => {
        setOutlets(data.outlets || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setOutlets([]);
        setLoading(false);
      });
  }, []);

  const kpis = useMemo(() => {
    let totalBudget = 0;
    let totalLift = 0;
    let activatedCount = 0;
    const budgetByType: Record<string, number> = {};

    outlets.forEach(o => {
      const budget = o.Trade_Spend_Allocation_LKR || 0;
      if (budget > 0) {
        totalBudget += budget;
        activatedCount++;
        const lift = (o.Maximum_Monthly_Liters || 0) - (o.Historical_Max_Volume || 0);
        if (lift > 0) totalLift += lift;
        
        const type = o.Outlet_Type || "Other";
        budgetByType[type] = (budgetByType[type] || 0) + budget;
      }
    });

    const pieData = Object.entries(budgetByType)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
      
    const COLORS = ['#b070ff', '#00d2ff', '#34d399', '#f472b6', '#fbbf24'];

    const sorted = [...outlets].sort((a, b) => (b.Maximum_Monthly_Liters || 0) - (a.Maximum_Monthly_Liters || 0)).slice(0, 15);
    const barData = sorted.map(o => ({
      name: o.Outlet_ID,
      Historical: o.Historical_Max_Volume || 0,
      Potential: o.Maximum_Monthly_Liters || 0
    }));

    // Line Chart Data (Cumulative ROI / S-Curve)
    const activatedOutlets = outlets
      .filter(o => (o.Trade_Spend_Allocation_LKR || 0) > 0)
      .map(o => {
        const lift = (o.Maximum_Monthly_Liters || 0) - (o.Historical_Max_Volume || 0);
        return { ...o, lift: lift > 0 ? lift : 0 };
      })
      .sort((a, b) => b.lift - a.lift); // Sort by highest ROI

    let runningTotal = 0;
    const lineData = activatedOutlets.map((o, index) => {
      runningTotal += o.lift;
      return {
        name: `Shop ${index + 1}`,
        id: o.Outlet_ID,
        "Cumulative Lift": runningTotal
      };
    });

    return { totalBudget, totalLift, activatedCount, pieData, COLORS, barData, lineData };
  }, [outlets]);

  const handleExplain = (outlet: any) => {
    setSelectedOutlet(outlet);
    setXaiLoading(true);
    setXaiResponse(null);

    if (window.innerWidth < 1024) {
      setTimeout(() => {
        document.getElementById('xai-panel')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }

    fetch(`http://localhost:8000/api/xai/${outlet.Outlet_ID}/explain`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        outlet_id: outlet.Outlet_ID,
        predicted_potential: outlet.Maximum_Monthly_Liters || 0,
        historical_max: outlet.Historical_Max_Volume || 0,
        poi_commercial: outlet.POI_Commercial_Decay || 0,
        competitor_density: outlet.Total_Competitor_Density || 0,
        outlet_type: outlet.Outlet_Type || "Unknown",
        allocated_budget: outlet.Trade_Spend_Allocation_LKR || 0,
      })
    })
      .then(res => res.json())
      .then(data => {
        setXaiResponse(data.explanation);
        setXaiLoading(false);
      })
      .catch(err => {
        setXaiResponse("Failed to fetch explanation.");
        setXaiLoading(false);
      });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass p-3 rounded-lg border border-white/10 text-sm">
          <p className="font-bold mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value.toLocaleString(undefined, {maximumFractionDigits:0})}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-10 font-sans text-foreground overflow-x-hidden">
      <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-gradient mb-2">Data Storm v7.0</h1>
          <p className="text-muted-foreground text-sm md:text-base flex items-center gap-2">
            <Activity className="w-4 h-4 md:w-5 md:h-5 text-primary shrink-0" />
            Executive Decision Engine & Trade Budget Optimizer
          </p>
        </div>
        <div className="flex flex-wrap gap-2 md:gap-4">
          <Badge variant="outline" className="glass px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm border-[#00d2ff]/50 text-[#00d2ff]">
            Province: Western
          </Badge>
          <Badge variant="outline" className="glass px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm border-primary/50 text-primary">
            Algorithm: 0/1 Greedy Knapsack
          </Badge>
        </div>
      </header>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="glass-card border-none bg-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#00d2ff]/10 rounded-full blur-3xl -mr-10 -mt-10 transition-all group-hover:bg-[#00d2ff]/20"></div>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-muted-foreground text-sm font-medium mb-1">Total Budget Allocated</p>
                <h3 className="text-3xl font-bold text-white">LKR {kpis.totalBudget.toLocaleString()}</h3>
              </div>
              <div className="p-3 glass rounded-lg"><DollarSign className="w-6 h-6 text-[#00d2ff]" /></div>
            </div>
            <p className="text-xs text-[#00d2ff] mt-4 flex items-center"><TrendingUp className="w-3 h-3 mr-1" /> 100% of constraint</p>
          </CardContent>
        </Card>
        
        <Card className="glass-card border-none bg-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#34d399]/10 rounded-full blur-3xl -mr-10 -mt-10 transition-all group-hover:bg-[#34d399]/20"></div>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-muted-foreground text-sm font-medium mb-1">Projected Volume Lift</p>
                <h3 className="text-3xl font-bold text-white">{kpis.totalLift.toLocaleString(undefined, {maximumFractionDigits:0})} L</h3>
              </div>
              <div className="p-3 glass rounded-lg"><Target className="w-6 h-6 text-[#34d399]" /></div>
            </div>
            <p className="text-xs text-[#34d399] mt-4 flex items-center"><Zap className="w-3 h-3 mr-1" /> Incremental demand unlocked</p>
          </CardContent>
        </Card>

        <Card className="glass-card border-none bg-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#b070ff]/10 rounded-full blur-3xl -mr-10 -mt-10 transition-all group-hover:bg-[#b070ff]/20"></div>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-muted-foreground text-sm font-medium mb-1">Outlets Activated</p>
                <h3 className="text-3xl font-bold text-white">{kpis.activatedCount}</h3>
              </div>
              <div className="p-3 glass rounded-lg"><MapPin className="w-6 h-6 text-[#b070ff]" /></div>
            </div>
            <p className="text-xs text-[#b070ff] mt-4 flex items-center"><Activity className="w-3 h-3 mr-1" /> High ROI targets identified</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="glass-card border-none lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-primary" /> Top 15 Outlets: Potential vs Historical
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={kpis.barData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="name" stroke="#ffffff50" tick={{fill: '#ffffff50', fontSize: 12}} />
                  <YAxis stroke="#ffffff50" tick={{fill: '#ffffff50', fontSize: 12}} />
                  <RechartsTooltip content={<CustomTooltip />} cursor={{fill: '#ffffff05'}} />
                  <Legend wrapperStyle={{paddingTop: '20px'}} />
                  <Bar dataKey="Historical" fill="#ffffff30" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Potential" fill="#b070ff" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <PieChart className="w-5 h-5 text-[#00d2ff]" /> Budget Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full flex items-center justify-center">
              {kpis.pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={kpis.pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {kpis.pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={kpis.COLORS[index % kpis.COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Legend layout="horizontal" verticalAlign="bottom" align="center" />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-muted-foreground flex items-center justify-center h-full">No budget data</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* S-Curve Line Chart Row */}
      <div className="mb-8">
        <Card className="glass-card border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#34d399]" /> Knapsack Optimization S-Curve (Cumulative ROI)
            </CardTitle>
            <CardDescription>Demonstrates diminishing returns: the first outlets funded generate the most volume lift.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={kpis.lineData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="name" stroke="#ffffff50" tick={false} />
                  <YAxis stroke="#ffffff50" tick={{fill: '#ffffff50', fontSize: 12}} />
                  <RechartsTooltip content={<CustomTooltip />} cursor={{ stroke: '#ffffff30', strokeWidth: 1 }} />
                  <Line type="monotone" dataKey="Cumulative Lift" stroke="#34d399" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#34d399' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Left Column: Data Table */}
        <div className="lg:col-span-2 space-y-6 w-full">
          <Card className="glass-card border-none w-full overflow-hidden">
            <CardHeader className="p-4 md:p-6 bg-white/5 border-b border-white/10">
              <CardTitle className="text-xl md:text-2xl flex items-center gap-2">
                <MapPin className="w-5 h-5 md:w-6 md:h-6 text-primary shrink-0" /> Outlet Intelligence Grid
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">Explore raw predictions and request AI analysis.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : (
                <ScrollArea className="h-[500px] w-full">
                  <div className="min-w-[700px] md:min-w-full">
                    <Table>
                      <TableHeader className="bg-black/40 sticky top-0 backdrop-blur-md z-10">
                        <TableRow className="border-b-white/10 hover:bg-transparent">
                          <TableHead className="pl-6 text-white">Outlet ID</TableHead>
                          <TableHead className="text-white">Type</TableHead>
                          <TableHead className="text-right text-white whitespace-nowrap">Max Historical (L)</TableHead>
                          <TableHead className="text-right text-primary whitespace-nowrap">Predicted Potential (L)</TableHead>
                          <TableHead className="text-right text-[#34d399]">Allocation (LKR)</TableHead>
                          <TableHead className="pr-6"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {outlets.slice(0, 150).map((outlet, idx) => (
                          <TableRow key={idx} className="border-b-white/5 hover:bg-white/5 transition-colors">
                            <TableCell className="font-medium pl-6">{outlet.Outlet_ID}</TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="bg-white/10 font-normal text-xs whitespace-nowrap">{outlet.Outlet_Type}</Badge>
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm">{outlet.Historical_Max_Volume?.toLocaleString(undefined, {maximumFractionDigits:0})}</TableCell>
                            <TableCell className="text-right font-mono font-bold text-primary text-sm">
                              {outlet.Maximum_Monthly_Liters?.toLocaleString(undefined, {maximumFractionDigits:0})}
                            </TableCell>
                            <TableCell className="text-right">
                              {outlet.Trade_Spend_Allocation_LKR > 0 ? (
                                <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 whitespace-nowrap font-mono">
                                  {outlet.Trade_Spend_Allocation_LKR.toLocaleString()}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right pr-6">
                              <Button size="sm" variant="outline" className="glass hover:bg-primary hover:text-black border-white/20 transition-all text-xs h-8" onClick={() => handleExplain(outlet)}>
                                Analyze <Cpu className="w-3 h-3 ml-2" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: XAI Panel */}
        <div id="xai-panel" className="w-full h-full">
          <Card className="glass-card border-none w-full h-full flex flex-col">
            <CardHeader className="border-b border-white/10 bg-white/5 p-4 md:p-6 shrink-0">
              <CardTitle className="text-xl md:text-2xl flex items-center gap-2">
                <Cpu className="w-5 h-5 md:w-6 md:h-6 text-[#b070ff] shrink-0" /> 
                <span className="text-gradient">Gemini XAI</span>
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">Explainable AI for executive decision making.</CardDescription>
            </CardHeader>
            <CardContent className="p-4 md:p-6 flex flex-col flex-1 min-h-0">
              {!selectedOutlet ? (
                <div className="flex-1 flex flex-col items-center justify-center opacity-50 space-y-4">
                  <Info className="w-12 h-12 md:w-16 md:h-16 mb-2 md:mb-4" />
                  <p className="text-lg md:text-xl font-semibold">Select an outlet</p>
                  <p className="text-xs md:text-sm max-w-[250px] text-center">Click 'Analyze' on any row to generate a real-time business explanation.</p>
                </div>
              ) : (
                <div className="w-full flex-1 flex flex-col min-h-0">
                  <div className="mb-4 md:mb-6 space-y-3 md:space-y-4 shrink-0">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3 md:pb-4">
                      <span className="text-muted-foreground text-sm md:text-base">Analyzing</span>
                      <span className="font-bold text-lg md:text-xl">{selectedOutlet.Outlet_ID}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 md:gap-4">
                      <div className="glass p-3 md:p-4 rounded-lg text-center flex flex-col justify-center">
                        <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider mb-1">Potential</p>
                        <p className="text-lg md:text-2xl font-bold text-primary">{selectedOutlet.Maximum_Monthly_Liters?.toLocaleString(undefined, {maximumFractionDigits:0})}L</p>
                      </div>
                      <div className="glass p-3 md:p-4 rounded-lg text-center flex flex-col justify-center">
                        <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider mb-1">Budget</p>
                        <p className="text-lg md:text-2xl font-bold text-emerald-400 truncate">Rs {selectedOutlet.Trade_Spend_Allocation_LKR?.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-1 bg-black/40 rounded-lg p-4 md:p-6 border border-white/10 relative overflow-hidden flex flex-col min-h-0">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#b070ff] to-[#00d2ff]"></div>
                    <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4 text-gradient shrink-0">Executive Summary</h3>
                    
                    {xaiLoading ? (
                      <div className="flex-1 flex flex-col items-center justify-center space-y-3 md:space-y-4">
                        <Loader2 className="w-6 h-6 md:w-8 md:h-8 animate-spin text-[#b070ff]" />
                        <p className="text-xs md:text-sm text-[#b070ff] animate-pulse text-center">Gemini is analyzing spatial data...</p>
                      </div>
                    ) : (
                      <div className="flex-1 overflow-y-auto pr-2">
                        <div className="prose prose-sm md:prose-base prose-invert max-w-none leading-relaxed text-gray-300">
                          {xaiResponse}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
