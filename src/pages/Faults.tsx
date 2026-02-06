import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Plus, Search, Edit, Trash2, Home, Zap, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface Fault {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  solution: string;
  symptoms: string[];
  tools: string[];
  dateAdded: string;
}

const Faults = () => {
  const { toast } = useToast();
  const [faults, setFaults] = useState<Fault[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [isAddingFault, setIsAddingFault] = useState(false);
  const [editingFault, setEditingFault] = useState<Fault | null>(null);

  // Averías predefinidas comunes
  const defaultFaults: Fault[] = [
    {
      id: '1',
      title: 'Cortocircuito en instalación',
      description: 'Contacto directo entre conductores de diferente potencial',
      category: 'electrical',
      severity: 'critical',
      solution: 'Localizar el punto de cortocircuito, verificar aislamiento de cables, reemplazar conductores dañados y revisar conexiones.',
      symptoms: ['Salto del magnetotérmico', 'Chispas', 'Olor a quemado', 'Pérdida total de suministro'],
      tools: ['Multímetro', 'Detector de cables', 'Alicates pelacables', 'Aislante eléctrico'],
      dateAdded: new Date().toISOString().split('T')[0]
    },
    {
      id: '2',
      title: 'Sobrecarga en circuito',
      description: 'Exceso de consumo eléctrico en un circuito específico',
      category: 'electrical',
      severity: 'high',
      solution: 'Redistribuir cargas, verificar potencia de electrodomésticos, instalar circuito adicional si es necesario.',
      symptoms: ['Disparo frecuente del magnetotérmico', 'Cables calientes', 'Luces que parpadean'],
      tools: ['Pinza amperimétrica', 'Multímetro', 'Calculadora de cargas'],
      dateAdded: new Date().toISOString().split('T')[0]
    },
    {
      id: '3',
      title: 'Fallo del diferencial',
      description: 'El interruptor diferencial no funciona correctamente',
      category: 'protection',
      severity: 'high',
      solution: 'Verificar conexiones, probar con botón de test, reemplazar diferencial si está defectuoso.',
      symptoms: ['No salta con el botón test', 'Disparos sin causa aparente', 'No rearma'],
      tools: ['Comprobador de diferenciales', 'Multímetro', 'Destornilladores aislados'],
      dateAdded: new Date().toISOString().split('T')[0]
    },
    {
      id: '4',
      title: 'Pérdida de aislamiento',
      description: 'Deterioro del aislamiento en conductores eléctricos',
      category: 'wiring',
      severity: 'medium',
      solution: 'Medir resistencia de aislamiento, localizar zona afectada, reemplazar cable o reparar aislamiento.',
      symptoms: ['Salto del diferencial', 'Corrientes de fuga', 'Humedad en instalación'],
      tools: ['Megóhmetro', 'Detector de humedad', 'Material aislante'],
      dateAdded: new Date().toISOString().split('T')[0]
    },
    {
      id: '5',
      title: 'Conexión defectuosa en cuadro',
      description: 'Mal contacto o conexión floja en el cuadro eléctrico',
      category: 'panel',
      severity: 'medium',
      solution: 'Revisar todas las conexiones, apretar bornes, limpiar contactos oxidados.',
      symptoms: ['Chisporroteo', 'Calentamiento de bornes', 'Pérdida intermitente de suministro'],
      tools: ['Destornilladores aislados', 'Limpiador de contactos', 'Llave dinamométrica'],
      dateAdded: new Date().toISOString().split('T')[0]
    },
    {
      id: '6',
      title: 'Avería en motor eléctrico',
      description: 'Fallo en motor de electrodoméstico o maquinaria',
      category: 'motor',
      severity: 'medium',
      solution: 'Verificar alimentación, medir resistencia de bobinados, revisar rodamientos y escobillas.',
      symptoms: ['Motor no arranca', 'Ruido excesivo', 'Sobrecalentamiento', 'Vibración anormal'],
      tools: ['Multímetro', 'Megóhmetro', 'Pinza amperimétrica', 'Lubricantes'],
      dateAdded: new Date().toISOString().split('T')[0]
    }
  ];

  useEffect(() => {
    // Cargar averías desde localStorage o usar las predefinidas
    const savedFaults = localStorage.getItem('electrician-faults');
    if (savedFaults) {
      setFaults(JSON.parse(savedFaults));
    } else {
      setFaults(defaultFaults);
      localStorage.setItem('electrician-faults', JSON.stringify(defaultFaults));
    }
  }, []);

  const saveFaults = (newFaults: Fault[]) => {
    setFaults(newFaults);
    localStorage.setItem('electrician-faults', JSON.stringify(newFaults));
  };

  const filteredFaults = faults.filter(fault => {
    const matchesSearch = fault.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         fault.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         fault.symptoms.some(symptom => symptom.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || fault.category === selectedCategory;
    const matchesSeverity = selectedSeverity === 'all' || fault.severity === selectedSeverity;
    
    return matchesSearch && matchesCategory && matchesSeverity;
  });

  const handleAddFault = (faultData: Omit<Fault, 'id' | 'dateAdded'>) => {
    const newFault: Fault = {
      ...faultData,
      id: Date.now().toString(),
      dateAdded: new Date().toISOString().split('T')[0]
    };
    const newFaults = [...faults, newFault];
    saveFaults(newFaults);
    setIsAddingFault(false);
    toast({
      title: "Avería añadida",
      description: "La nueva avería se ha guardado correctamente.",
    });
  };

  const handleEditFault = (faultData: Omit<Fault, 'id' | 'dateAdded'>) => {
    if (!editingFault) return;
    
    const updatedFault: Fault = {
      ...faultData,
      id: editingFault.id,
      dateAdded: editingFault.dateAdded
    };
    const newFaults = faults.map(f => f.id === editingFault.id ? updatedFault : f);
    saveFaults(newFaults);
    setEditingFault(null);
    toast({
      title: "Avería actualizada",
      description: "Los cambios se han guardado correctamente.",
    });
  };

  const handleDeleteFault = (id: string) => {
    const newFaults = faults.filter(f => f.id !== id);
    saveFaults(newFaults);
    toast({
      title: "Avería eliminada",
      description: "La avería se ha eliminado correctamente.",
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'low': return <CheckCircle className="h-4 w-4" />;
      case 'medium': return <AlertTriangle className="h-4 w-4" />;
      case 'high': return <AlertTriangle className="h-4 w-4" />;
      case 'critical': return <XCircle className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-lg border-b-4 border-red-600">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-red-600 to-red-700 p-3 rounded-lg">
                <AlertTriangle className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Gestión de Averías</h1>
                <p className="text-gray-600">Base de datos de averías eléctricas comunes</p>
              </div>
            </div>
            <Link to="/">
              <Button variant="outline" className="flex items-center space-x-2">
                <Home className="h-4 w-4" />
                <span>Volver a Calculadoras</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Filtros y búsqueda */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-64">
              <Label htmlFor="search">Buscar averías</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Buscar por título, descripción o síntomas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="category">Categoría</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las categorías</SelectItem>
                  <SelectItem value="electrical">Eléctrica</SelectItem>
                  <SelectItem value="protection">Protección</SelectItem>
                  <SelectItem value="wiring">Cableado</SelectItem>
                  <SelectItem value="panel">Cuadro eléctrico</SelectItem>
                  <SelectItem value="motor">Motores</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="severity">Severidad</Label>
              <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las severidades</SelectItem>
                  <SelectItem value="low">Baja</SelectItem>
                  <SelectItem value="medium">Media</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                  <SelectItem value="critical">Crítica</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Dialog open={isAddingFault} onOpenChange={setIsAddingFault}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800">
                  <Plus className="h-4 w-4 mr-2" />
                  Añadir Avería
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Añadir Nueva Avería</DialogTitle>
                  <DialogDescription>
                    Completa la información de la nueva avería eléctrica.
                  </DialogDescription>
                </DialogHeader>
                <FaultForm onSubmit={handleAddFault} onCancel={() => setIsAddingFault(false)} />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Lista de averías */}
        <div className="grid gap-6">
          {filteredFaults.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron averías</h3>
                <p className="text-gray-600">Intenta ajustar los filtros de búsqueda o añade una nueva avería.</p>
              </CardContent>
            </Card>
          ) : (
            filteredFaults.map((fault) => (
              <Card key={fault.id} className="shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <CardTitle className="text-xl">{fault.title}</CardTitle>
                        <Badge className={`${getSeverityColor(fault.severity)} flex items-center space-x-1`}>
                          {getSeverityIcon(fault.severity)}
                          <span className="capitalize">{fault.severity}</span>
                        </Badge>
                        <Badge variant="outline" className="capitalize">
                          {fault.category}
                        </Badge>
                      </div>
                      <CardDescription className="text-base">
                        {fault.description}
                      </CardDescription>
                    </div>
                    <div className="flex space-x-2">
                      <Dialog open={editingFault?.id === fault.id} onOpenChange={(open) => !open && setEditingFault(null)}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingFault(fault)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Editar Avería</DialogTitle>
                            <DialogDescription>
                              Modifica la información de la avería.
                            </DialogDescription>
                          </DialogHeader>
                          <FaultForm
                            initialData={fault}
                            onSubmit={handleEditFault}
                            onCancel={() => setEditingFault(null)}
                          />
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteFault(fault.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <AlertTriangle className="h-4 w-4 mr-2 text-orange-500" />
                        Síntomas
                      </h4>
                      <ul className="space-y-1">
                        {fault.symptoms.map((symptom, index) => (
                          <li key={index} className="text-sm text-gray-600 flex items-center">
                            <span className="w-2 h-2 bg-orange-400 rounded-full mr-2"></span>
                            {symptom}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <Zap className="h-4 w-4 mr-2 text-blue-500" />
                        Herramientas necesarias
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {fault.tools.map((tool, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tool}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-6">
                    <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                      <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                      Solución
                    </h4>
                    <p className="text-gray-700 bg-green-50 p-4 rounded-lg border-l-4 border-green-400">
                      {fault.solution}
                    </p>
                  </div>
                  <div className="mt-4 text-xs text-gray-500">
                    Añadida el: {new Date(fault.dateAdded).toLocaleDateString('es-ES')}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

// Componente del formulario para añadir/editar averías
const FaultForm: React.FC<{
  initialData?: Fault;
  onSubmit: (data: Omit<Fault, 'id' | 'dateAdded'>) => void;
  onCancel: () => void;
}> = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    category: initialData?.category || 'electrical',
    severity: initialData?.severity || 'medium',
    solution: initialData?.solution || '',
    symptoms: initialData?.symptoms.join(', ') || '',
    tools: initialData?.tools.join(', ') || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title: formData.title,
      description: formData.description,
      category: formData.category,
      severity: formData.severity as Fault['severity'],
      solution: formData.solution,
      symptoms: formData.symptoms.split(',').map(s => s.trim()).filter(s => s),
      tools: formData.tools.split(',').map(t => t.trim()).filter(t => t)
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Título de la avería</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Ej: Cortocircuito en instalación"
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Descripción</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Descripción detallada de la avería"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="category">Categoría</Label>
          <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="electrical">Eléctrica</SelectItem>
              <SelectItem value="protection">Protección</SelectItem>
              <SelectItem value="wiring">Cableado</SelectItem>
              <SelectItem value="panel">Cuadro eléctrico</SelectItem>
              <SelectItem value="motor">Motores</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="severity">Severidad</Label>
          <Select value={formData.severity} onValueChange={(value) => setFormData({ ...formData, severity: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Baja</SelectItem>
              <SelectItem value="medium">Media</SelectItem>
              <SelectItem value="high">Alta</SelectItem>
              <SelectItem value="critical">Crítica</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label htmlFor="symptoms">Síntomas (separados por comas)</Label>
        <Textarea
          id="symptoms"
          value={formData.symptoms}
          onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
          placeholder="Ej: Salto del magnetotérmico, Chispas, Olor a quemado"
          required
        />
      </div>
      <div>
        <Label htmlFor="tools">Herramientas necesarias (separadas por comas)</Label>
        <Textarea
          id="tools"
          value={formData.tools}
          onChange={(e) => setFormData({ ...formData, tools: e.target.value })}
          placeholder="Ej: Multímetro, Detector de cables, Alicates pelacables"
          required
        />
      </div>
      <div>
        <Label htmlFor="solution">Solución</Label>
        <Textarea
          id="solution"
          value={formData.solution}
          onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
          placeholder="Descripción detallada de cómo resolver la avería"
          required
        />
      </div>
      <div className="flex space-x-4 pt-4">
        <Button type="submit" className="flex-1">
          {initialData ? 'Actualizar' : 'Añadir'} Avería
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Cancelar
        </Button>
      </div>
    </form>
  );
};

export default Faults;