import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, Zap, Shield, AlertTriangle, History, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';

const Index = () => {
  const { toast } = useToast();
  const [cableResults, setCableResults] = useState<any>(null);
  const [magneticResults, setMagneticResults] = useState<any>(null);
  const [differentialResults, setDifferentialResults] = useState<any>(null);

  // Calculadora de cables
  const calculateCable = (power: number, distance: number, voltage: number, phases: number) => {
    // Fórmula según REBT: S = (2 * P * L) / (γ * U * ΔU)
    // γ = 56 (conductividad del cobre)
    // ΔU = 3% para circuitos de fuerza, 3% para alumbrado
    const conductivity = 56;
    const voltageDrop = voltage * 0.03; // 3% de caída de tensión
    const current = power / (voltage * (phases === 3 ? Math.sqrt(3) : 1));
    
    let section;
    if (phases === 1) {
      section = (2 * power * distance) / (conductivity * voltage * voltageDrop);
    } else {
      section = (Math.sqrt(3) * power * distance) / (conductivity * voltage * voltageDrop);
    }
    
    // Secciones comerciales disponibles
    const commercialSections = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
    const recommendedSection = commercialSections.find(s => s >= section) || commercialSections[commercialSections.length - 1];
    
    // Intensidad máxima admisible según sección (valores aproximados REBT)
    const maxCurrentBySection: { [key: number]: number } = {
      1.5: 15, 2.5: 21, 4: 27, 6: 36, 10: 50, 16: 68, 25: 89, 35: 110, 50: 134, 70: 171, 95: 207, 120: 239, 150: 272, 185: 310, 240: 354
    };
    
    const maxCurrent = maxCurrentBySection[recommendedSection] || 0;
    
    return {
      calculatedSection: section.toFixed(2),
      recommendedSection,
      current: current.toFixed(2),
      maxCurrent,
      isValid: current <= maxCurrent,
      voltageDrop: voltageDrop.toFixed(2)
    };
  };

  // Calculadora de magnetotérmicos
  const calculateMagnetic = (power: number, voltage: number, phases: number, safetyFactor: number = 1.25) => {
    const current = power / (voltage * (phases === 3 ? Math.sqrt(3) : 1));
    const nominalCurrent = current * safetyFactor;
    
    // Valores comerciales de magnetotérmicos
    const commercialValues = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125];
    const recommendedValue = commercialValues.find(v => v >= nominalCurrent) || commercialValues[commercialValues.length - 1];
    
    // Curvas de disparo
    let curve = 'C'; // Por defecto
    if (power < 1000) curve = 'B'; // Cargas resistivas
    if (power > 5000) curve = 'D'; // Motores grandes
    
    return {
      current: current.toFixed(2),
      nominalCurrent: nominalCurrent.toFixed(2),
      recommendedValue,
      curve,
      safetyFactor
    };
  };

  // Calculadora de diferenciales
  const calculateDifferential = (installationType: string, current: number) => {
    let sensitivity = 30; // mA por defecto
    let type = 'AC';
    
    switch (installationType) {
      case 'residential':
        sensitivity = 30;
        type = 'AC';
        break;
      case 'industrial':
        sensitivity = current > 63 ? 300 : 30;
        type = 'A';
        break;
      case 'medical':
        sensitivity = 10;
        type = 'B';
        break;
      case 'it':
        sensitivity = 30;
        type = 'B';
        break;
      default:
        sensitivity = 30;
        type = 'AC';
    }
    
    // Valores comerciales de corriente nominal
    const commercialCurrents = [25, 40, 63, 80, 100, 125];
    const recommendedCurrent = commercialCurrents.find(c => c >= current) || commercialCurrents[commercialCurrents.length - 1];
    
    return {
      sensitivity,
      type,
      recommendedCurrent,
      installationType
    };
  };

  const handleCableCalculation = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const power = parseFloat(formData.get('power') as string);
    const distance = parseFloat(formData.get('distance') as string);
    const voltage = parseFloat(formData.get('voltage') as string);
    const phases = parseInt(formData.get('phases') as string);
    
    if (power && distance && voltage && phases) {
      const result = calculateCable(power, distance, voltage, phases);
      setCableResults(result);
      toast({
        title: "Cálculo completado",
        description: `Sección recomendada: ${result.recommendedSection} mm²`,
      });
    }
  };

  const handleMagneticCalculation = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const power = parseFloat(formData.get('magneticPower') as string);
    const voltage = parseFloat(formData.get('magneticVoltage') as string);
    const phases = parseInt(formData.get('magneticPhases') as string);
    
    if (power && voltage && phases) {
      const result = calculateMagnetic(power, voltage, phases);
      setMagneticResults(result);
      toast({
        title: "Cálculo completado",
        description: `Magnetotérmico recomendado: ${result.recommendedValue}A curva ${result.curve}`,
      });
    }
  };

  const handleDifferentialCalculation = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const installationType = formData.get('installationType') as string;
    const current = parseFloat(formData.get('differentialCurrent') as string);
    
    if (installationType && current) {
      const result = calculateDifferential(installationType, current);
      setDifferentialResults(result);
      toast({
        title: "Cálculo completado",
        description: `Diferencial recomendado: ${result.recommendedCurrent}A/${result.sensitivity}mA tipo ${result.type}`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-lg border-b-4 border-blue-600">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-3 rounded-lg">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">ElectroTools Pro</h1>
                <p className="text-gray-600">Herramientas de cálculo eléctrico profesional</p>
              </div>
            </div>
            <nav className="flex space-x-4">
              <Link to="/faults">
                <Button variant="outline" className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Averías</span>
                </Button>
              </Link>
              <Link to="/history">
                <Button variant="outline" className="flex items-center space-x-2">
                  <History className="h-4 w-4" />
                  <span>Historial</span>
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="outline" className="flex items-center space-x-2">
                  <Info className="h-4 w-4" />
                  <span>Normativas</span>
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Calculadoras Eléctricas REBT</h2>
          <p className="text-gray-600">Herramientas de cálculo según el Reglamento Electrotécnico de Baja Tensión</p>
        </div>

        <Tabs defaultValue="cables" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="cables" className="flex items-center space-x-2">
              <Calculator className="h-4 w-4" />
              <span>Cables</span>
            </TabsTrigger>
            <TabsTrigger value="magnetic" className="flex items-center space-x-2">
              <Zap className="h-4 w-4" />
              <span>Magnetotérmicos</span>
            </TabsTrigger>
            <TabsTrigger value="differential" className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>Diferenciales</span>
            </TabsTrigger>
          </TabsList>

          {/* Calculadora de Cables */}
          <TabsContent value="cables">
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="shadow-lg">
                <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
                  <CardTitle className="flex items-center space-x-2">
                    <Calculator className="h-5 w-5" />
                    <span>Cálculo de Sección de Cables</span>
                  </CardTitle>
                  <CardDescription className="text-blue-100">
                    Según normativa REBT - ITC-BT-19
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleCableCalculation} className="space-y-4">
                    <div>
                      <Label htmlFor="power">Potencia (W)</Label>
                      <Input id="power" name="power" type="number" placeholder="Ej: 3500" required />
                    </div>
                    <div>
                      <Label htmlFor="distance">Distancia (m)</Label>
                      <Input id="distance" name="distance" type="number" placeholder="Ej: 25" required />
                    </div>
                    <div>
                      <Label htmlFor="voltage">Tensión (V)</Label>
                      <Select name="voltage" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar tensión" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="230">230V (Monofásico)</SelectItem>
                          <SelectItem value="400">400V (Trifásico)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="phases">Número de fases</Label>
                      <Select name="phases" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar fases" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Monofásico</SelectItem>
                          <SelectItem value="3">Trifásico</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
                      Calcular Sección
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {cableResults && (
                <Card className="shadow-lg border-green-200">
                  <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-t-lg">
                    <CardTitle>Resultados - Sección de Cable</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="font-medium">Sección calculada:</span>
                        <span>{cableResults.calculatedSection} mm²</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Sección recomendada:</span>
                        <span className="font-bold text-green-600">{cableResults.recommendedSection} mm²</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Corriente calculada:</span>
                        <span>{cableResults.current} A</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Corriente máxima:</span>
                        <span>{cableResults.maxCurrent} A</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Caída de tensión:</span>
                        <span>{cableResults.voltageDrop} V (3%)</span>
                      </div>
                      <div className={`p-3 rounded-lg ${cableResults.isValid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {cableResults.isValid ? '✓ Cálculo válido' : '⚠ Revisar cálculo - Corriente excesiva'}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Calculadora de Magnetotérmicos */}
          <TabsContent value="magnetic">
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="shadow-lg">
                <CardHeader className="bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-t-lg">
                  <CardTitle className="flex items-center space-x-2">
                    <Zap className="h-5 w-5" />
                    <span>Cálculo de Magnetotérmicos</span>
                  </CardTitle>
                  <CardDescription className="text-orange-100">
                    Según normativa REBT - ITC-BT-22
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleMagneticCalculation} className="space-y-4">
                    <div>
                      <Label htmlFor="magneticPower">Potencia (W)</Label>
                      <Input id="magneticPower" name="magneticPower" type="number" placeholder="Ej: 2200" required />
                    </div>
                    <div>
                      <Label htmlFor="magneticVoltage">Tensión (V)</Label>
                      <Select name="magneticVoltage" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar tensión" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="230">230V (Monofásico)</SelectItem>
                          <SelectItem value="400">400V (Trifásico)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="magneticPhases">Número de fases</Label>
                      <Select name="magneticPhases" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar fases" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Monofásico</SelectItem>
                          <SelectItem value="3">Trifásico</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" className="w-full bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800">
                      Calcular Magnetotérmico
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {magneticResults && (
                <Card className="shadow-lg border-orange-200">
                  <CardHeader className="bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-t-lg">
                    <CardTitle>Resultados - Magnetotérmico</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="font-medium">Corriente nominal:</span>
                        <span>{magneticResults.current} A</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Con factor seguridad:</span>
                        <span>{magneticResults.nominalCurrent} A</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Magnetotérmico recomendado:</span>
                        <span className="font-bold text-orange-600">{magneticResults.recommendedValue} A</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Curva de disparo:</span>
                        <span className="font-bold">{magneticResults.curve}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Factor de seguridad:</span>
                        <span>{magneticResults.safetyFactor}</span>
                      </div>
                      <div className="p-3 rounded-lg bg-orange-100 text-orange-800">
                        ℹ Curva B: Cargas resistivas | C: Uso general | D: Motores
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Calculadora de Diferenciales */}
          <TabsContent value="differential">
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="shadow-lg">
                <CardHeader className="bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-t-lg">
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-5 w-5" />
                    <span>Cálculo de Diferenciales</span>
                  </CardTitle>
                  <CardDescription className="text-purple-100">
                    Según normativa REBT - ITC-BT-24
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleDifferentialCalculation} className="space-y-4">
                    <div>
                      <Label htmlFor="installationType">Tipo de instalación</Label>
                      <Select name="installationType" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="residential">Residencial</SelectItem>
                          <SelectItem value="industrial">Industrial</SelectItem>
                          <SelectItem value="medical">Médica</SelectItem>
                          <SelectItem value="it">Informática</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="differentialCurrent">Corriente nominal (A)</Label>
                      <Input id="differentialCurrent" name="differentialCurrent" type="number" placeholder="Ej: 25" required />
                    </div>
                    <Button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800">
                      Calcular Diferencial
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {differentialResults && (
                <Card className="shadow-lg border-purple-200">
                  <CardHeader className="bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-t-lg">
                    <CardTitle>Resultados - Diferencial</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="font-medium">Tipo de instalación:</span>
                        <span className="capitalize">{differentialResults.installationType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Sensibilidad recomendada:</span>
                        <span className="font-bold text-purple-600">{differentialResults.sensitivity} mA</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Tipo de diferencial:</span>
                        <span className="font-bold">{differentialResults.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Corriente nominal:</span>
                        <span className="font-bold text-purple-600">{differentialResults.recommendedCurrent} A</span>
                      </div>
                      <div className="p-3 rounded-lg bg-purple-100 text-purple-800">
                        ℹ Tipo AC: Corriente alterna | A: AC + pulsante | B: AC + continua
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Imagen de herramientas */}
        <div className="mt-12 text-center">
          <img 
            src="https://images.unsplash.com/photo-1581166397057-235af2b3c6dd?w=800&auto=format&fit=crop&q=80" 
            alt="Herramientas eléctricas profesionales" 
            className="mx-auto rounded-lg shadow-lg max-w-2xl w-full"
          />
        </div>
      </main>
    </div>
  );
};

export default Index;
