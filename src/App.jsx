import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Mic, CreditCard, PiggyBank, Plus, X, Calendar, Tag, DollarSign, LogOut, User } from 'lucide-react';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(true);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [authForm, setAuthForm] = useState({ username: '', password: '' });
  
  const [ingresos, setIngresos] = useState(0);
  const [gastos, setGastos] = useState(0);
  const [deudas, setDeudas] = useState([]);
  const [showModal, setShowModal] = useState(null);
  const [transacciones, setTransacciones] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    tipo: 'gasto',
    monto: '',
    categoria: '',
    descripcion: '',
    fecha: new Date().toISOString().split('T')[0]
  });

  const [deudaForm, setDeudaForm] = useState({
    nombre: '',
    saldoTotal: '',
    fechaLimite: '',
    pagoMinimo: '',
    mesesSinIntereses: false,
    tieneIntereses: false,
    tasaInteres: '',
    cantidadPagar: '',
    tipoDeuda: '',
    periodicidad: 'Mensual'
  });

  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [analyzingReceipt, setAnalyzingReceipt] = useState(false);

  // Check for logged in user on mount
  useEffect(() => {
    checkLoggedInUser();
  }, []);

  // Load user data when user changes
  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser]);

  const checkLoggedInUser = async () => {
    try {
      // Try window.storage first
      if (window.storage) {
        const result = await window.storage.get('logged-in-user');
        if (result) {
          setCurrentUser(result.value);
          setShowAuthModal(false);
        }
      } else {
        // Fallback to localStorage
        const user = localStorage.getItem('logged-in-user');
        if (user) {
          setCurrentUser(user);
          setShowAuthModal(false);
        }
      }
    } catch (error) {
      console.log('No logged in user:', error);
      // Try localStorage as fallback
      try {
        const user = localStorage.getItem('logged-in-user');
        if (user) {
          setCurrentUser(user);
          setShowAuthModal(false);
        }
      } catch (e) {
        console.log('LocalStorage also failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async () => {
    if (!authForm.username || !authForm.password) {
      alert('Por favor completa todos los campos');
      return;
    }

    try {
      const userKey = `user:${authForm.username}`;
      let userData = null;
      
      // Try window.storage first
      if (window.storage) {
        try {
          const result = await window.storage.get(userKey);
          if (result) {
            userData = JSON.parse(result.value);
          }
        } catch (error) {
          // User doesn't exist in window.storage, try localStorage
          const localData = localStorage.getItem(userKey);
          if (localData) {
            userData = JSON.parse(localData);
          }
        }
      } else {
        // Use localStorage directly
        const localData = localStorage.getItem(userKey);
        if (localData) {
          userData = JSON.parse(localData);
        }
      }
      
      if (!userData) {
        alert('Usuario no encontrado. Por favor regístrate primero.');
        return;
      }

      if (userData.password !== authForm.password) {
        alert('Contraseña incorrecta');
        return;
      }

      setCurrentUser(authForm.username);
      
      // Save to both storages
      if (window.storage) {
        await window.storage.set('logged-in-user', authForm.username);
      }
      localStorage.setItem('logged-in-user', authForm.username);
      
      setShowAuthModal(false);
      setAuthForm({ username: '', password: '' });
    } catch (error) {
      console.error('Error logging in:', error);
      alert('Error al iniciar sesión: ' + error.message);
    }
  };

  const register = async () => {
    if (!authForm.username || !authForm.password) {
      alert('Por favor completa todos los campos');
      return;
    }

    if (authForm.username.length < 3) {
      alert('El usuario debe tener al menos 3 caracteres');
      return;
    }

    if (authForm.password.length < 4) {
      alert('La contraseña debe tener al menos 4 caracteres');
      return;
    }

    try {
      const userKey = `user:${authForm.username}`;
      let existing = null;
      
      // Check if user exists in either storage
      if (window.storage) {
        try {
          const result = await window.storage.get(userKey);
          if (result) {
            existing = result;
          }
        } catch (error) {
          // Check localStorage
          const localData = localStorage.getItem(userKey);
          if (localData) {
            existing = { value: localData };
          }
        }
      } else {
        const localData = localStorage.getItem(userKey);
        if (localData) {
          existing = { value: localData };
        }
      }
      
      if (existing) {
        alert('Este usuario ya existe. Por favor inicia sesión.');
        return;
      }

      const newUser = {
        username: authForm.username,
        password: authForm.password,
        createdAt: new Date().toISOString()
      };

      const userDataString = JSON.stringify(newUser);
      
      // Save to both storages
      if (window.storage) {
        await window.storage.set(userKey, userDataString);
        await window.storage.set('logged-in-user', authForm.username);
      }
      localStorage.setItem(userKey, userDataString);
      localStorage.setItem('logged-in-user', authForm.username);
      
      setCurrentUser(authForm.username);
      setShowAuthModal(false);
      setAuthForm({ username: '', password: '' });
      alert('¡Cuenta creada exitosamente!');
    } catch (error) {
      console.error('Error registering:', error);
      alert('Error al crear la cuenta: ' + error.message);
    }
  };

  const logout = async () => {
    try {
      if (window.storage) {
        await window.storage.delete('logged-in-user');
      }
      localStorage.removeItem('logged-in-user');
      
      setCurrentUser(null);
      setShowAuthModal(true);
      // Reset all data
      setIngresos(0);
      setGastos(0);
      setDeudas([]);
      setTransacciones([]);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const loadData = async () => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      const dataKey = `finance-data:${currentUser}`;
      let data = null;
      
      // Try window.storage first
      if (window.storage) {
        try {
          const result = await window.storage.get(dataKey);
          if (result) {
            data = JSON.parse(result.value);
          }
        } catch (error) {
          // Try localStorage
          const localData = localStorage.getItem(dataKey);
          if (localData) {
            data = JSON.parse(localData);
          }
        }
      } else {
        // Use localStorage directly
        const localData = localStorage.getItem(dataKey);
        if (localData) {
          data = JSON.parse(localData);
        }
      }
      
      if (data) {
        setIngresos(data.ingresos || 0);
        setGastos(data.gastos || 0);
        setDeudas(data.deudas || []);
        setAhorro(data.ahorro || 0);
        setTransacciones(data.transacciones || []);
      }
    } catch (error) {
      console.log('No previous data found for user:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveData = async (newData) => {
    if (!currentUser) return;
    
    try {
      const dataKey = `finance-data:${currentUser}`;
      const dataString = JSON.stringify(newData);
      
      // Save to both storages
      if (window.storage) {
        await window.storage.set(dataKey, dataString);
      }
      localStorage.setItem(dataKey, dataString);
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const balance = ingresos - gastos;

  const agregarTransaccion = () => {
    if (!formData.monto || !formData.categoria) {
      alert('Por favor completa los campos requeridos');
      return;
    }

    const monto = parseFloat(formData.monto);
    const nuevaTransaccion = {
      id: Date.now(),
      ...formData,
      monto
    };

    const nuevasTransacciones = [nuevaTransaccion, ...transacciones];
    let nuevosIngresos = ingresos;
    let nuevosGastos = gastos;

    if (formData.tipo === 'ingreso') {
      nuevosIngresos += monto;
    } else {
      nuevosGastos += monto;
    }

    const newData = {
      ingresos: nuevosIngresos,
      gastos: nuevosGastos,
      deudas,
      ahorro,
      transacciones: nuevasTransacciones
    };

    setIngresos(nuevosIngresos);
    setGastos(nuevosGastos);
    setTransacciones(nuevasTransacciones);
    saveData(newData);

    setFormData({
      tipo: formData.tipo,
      monto: '',
      categoria: '',
      descripcion: '',
      fecha: new Date().toISOString().split('T')[0]
    });
    setShowModal(null);
  };

  const eliminarTransaccion = (id) => {
    const transaccion = transacciones.find(t => t.id === id);
    const nuevasTransacciones = transacciones.filter(t => t.id !== id);
    
    let nuevosIngresos = ingresos;
    let nuevosGastos = gastos;

    if (transaccion.tipo === 'ingreso') {
      nuevosIngresos -= transaccion.monto;
    } else {
      nuevosGastos -= transaccion.monto;
    }

    const newData = {
      ingresos: nuevosIngresos,
      gastos: nuevosGastos,
      deudas,
      ahorro,
      transacciones: nuevasTransacciones
    };

    setIngresos(nuevosIngresos);
    setGastos(nuevosGastos);
    setTransacciones(nuevasTransacciones);
    saveData(newData);
  };

  const agregarDeuda = () => {
    if (!deudaForm.nombre || !deudaForm.saldoTotal || !deudaForm.fechaLimite || !deudaForm.tipoDeuda) {
      alert('Por favor completa los campos requeridos: Nombre, Saldo Total, Fecha Límite y Tipo de Deuda');
      return;
    }

    const saldoTotal = parseFloat(deudaForm.saldoTotal);
    const pagoMinimo = deudaForm.pagoMinimo ? parseFloat(deudaForm.pagoMinimo) : saldoTotal * 0.05; // 5% default
    const cantidadPagar = deudaForm.cantidadPagar ? parseFloat(deudaForm.cantidadPagar) : pagoMinimo;

    const nuevaDeuda = {
      id: Date.now(),
      nombre: deudaForm.nombre,
      saldoTotal,
      saldoActual: saldoTotal,
      fechaLimite: deudaForm.fechaLimite,
      pagoMinimo,
      mesesSinIntereses: deudaForm.mesesSinIntereses,
      tieneIntereses: deudaForm.tieneIntereses,
      tasaInteres: deudaForm.tieneIntereses ? parseFloat(deudaForm.tasaInteres || 0) : 0,
      cantidadPagar,
      tipoDeuda: deudaForm.tipoDeuda,
      periodicidad: deudaForm.periodicidad,
      createdAt: new Date().toISOString(),
      pagos: []
    };

    const nuevasDeudas = [...deudas, nuevaDeuda];
    setDeudas(nuevasDeudas);

    const newData = {
      ingresos,
      gastos,
      deudas: nuevasDeudas,
      ahorro,
      transacciones
    };

    saveData(newData);
    setShowModal(null);
    setDeudaForm({
      nombre: '',
      saldoTotal: '',
      fechaLimite: '',
      pagoMinimo: '',
      mesesSinIntereses: false,
      tieneIntereses: false,
      tasaInteres: '',
      cantidadPagar: '',
      tipoDeuda: '',
      periodicidad: 'Mensual'
    });
  };

  const eliminarDeuda = (id) => {
    if (confirm('¿Estás seguro de eliminar esta deuda?')) {
      const nuevasDeudas = deudas.filter(d => d.id !== id);
      setDeudas(nuevasDeudas);

      const newData = {
        ingresos,
        gastos,
        deudas: nuevasDeudas,
        ahorro,
        transacciones
      };

      saveData(newData);
    }
  };

  const calcularDiasFaltantes = (fechaLimite) => {
    const hoy = new Date();
    const limite = new Date(fechaLimite);
    const diffTime = limite - hoy;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getDeudasSemana = () => {
    return deudas.filter(d => {
      const dias = calcularDiasFaltantes(d.fechaLimite);
      return dias >= 0 && dias <= 7;
    });
  };

  const getTotalDeudasSemana = () => {
    const deudasSemana = getDeudasSemana();
    return deudasSemana.reduce((sum, d) => sum + d.cantidadPagar, 0);
  };

  const analyzeReceipt = async (imageBase64) => {
    setAnalyzingReceipt(true);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image",
                  source: {
                    type: "base64",
                    media_type: "image/jpeg",
                    data: imageBase64
                  }
                },
                {
                  type: "text",
                  text: `Analiza este ticket/recibo y extrae la siguiente información en formato JSON:
{
  "monto": número total a pagar,
  "descripcion": nombre del establecimiento o descripción breve,
  "fecha": fecha en formato YYYY-MM-DD (si no está visible usa la fecha de hoy),
  "categoria": una de estas categorías: Comida, Transporte, Entretenimiento, Servicios, Salud, Educación, Compras, Otros
}

Responde SOLO con el objeto JSON, sin texto adicional.`
                }
              ]
            }
          ]
        })
      });

      const data = await response.json();
      const textContent = data.content.find(item => item.type === "text");
      
      if (textContent) {
        // Remove markdown code blocks if present
        let jsonText = textContent.text.trim();
        jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        
        const extractedData = JSON.parse(jsonText);
        
        // Pre-fill the form with extracted data
        setFormData({
          tipo: 'gasto',
          monto: extractedData.monto.toString(),
          categoria: extractedData.categoria,
          descripcion: extractedData.descripcion,
          fecha: extractedData.fecha
        });

        setShowCamera(false);
        setCapturedImage(null);
        setShowModal('gasto');
        
        alert('✅ Ticket analizado exitosamente! Revisa y confirma los datos.');
      }
    } catch (error) {
      console.error('Error analyzing receipt:', error);
      alert('Error al analizar el ticket. Por favor intenta de nuevo o ingresa los datos manualmente.');
    } finally {
      setAnalyzingReceipt(false);
    }
  };

  const handleCameraCapture = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Convert to base64
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target.result.split(',')[1];
      setCapturedImage(e.target.result);
      await analyzeReceipt(base64Data);
    };
    reader.readAsDataURL(file);
  };

  const categoriasGasto = ['Comida', 'Transporte', 'Entretenimiento', 'Servicios', 'Salud', 'Educación', 'Compras', 'Otros'];
  const categoriasIngreso = ['Salario', 'Freelance', 'Inversiones', 'Ventas', 'Regalo', 'Otros'];
  const tiposDeuda = ['tarjeta_credito', 'prestamo_personal', 'hipoteca', 'prestamo_auto', 'prestamo_educativo', 'otro'];
  const ahorro = 0; // Placeholder for future implementation

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Cargando...</div>
      </div>
    );
  }

  // Auth Modal
  if (showAuthModal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <User size={40} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Mi Finanzas</h1>
            <p className="text-gray-600 mt-2">
              {authMode === 'login' ? 'Inicia sesión para continuar' : 'Crea tu cuenta'}
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Usuario</label>
              <input
                type="text"
                value={authForm.username}
                onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none"
                placeholder="Tu nombre de usuario"
                onKeyPress={(e) => e.key === 'Enter' && (authMode === 'login' ? login() : register())}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
              <input
                type="password"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none"
                placeholder="Tu contraseña"
                onKeyPress={(e) => e.key === 'Enter' && (authMode === 'login' ? login() : register())}
              />
            </div>

            <button
              onClick={authMode === 'login' ? login : register}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg"
            >
              {authMode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
            </button>

            <div className="text-center">
              <button
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthForm({ username: '', password: '' });
                }}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                {authMode === 'login' 
                  ? '¿No tienes cuenta? Regístrate' 
                  : '¿Ya tienes cuenta? Inicia sesión'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-20">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* User Header */}
        <div className="bg-white rounded-2xl p-4 border-2 border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
              <User size={24} className="text-white" />
            </div>
            <div>
              <div className="font-bold text-gray-800">{currentUser}</div>
              <div className="text-sm text-gray-600">Mi cuenta</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors"
          >
            <LogOut size={18} />
            <span className="font-medium">Salir</span>
          </button>
        </div>

        {/* Header */}
        <div className="text-center py-6">
          <h1 className="text-3xl font-bold text-gray-800">Mi Finanzas</h1>
          <p className="text-gray-600 mt-2">Controla tus gastos e ingresos</p>
        </div>

        {/* Alerta de Deudas */}
        {getDeudasSemana().length > 0 && (
          <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-2xl p-4 text-white shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center flex-shrink-0">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              </div>
              <div className="flex-1">
                <div className="font-bold text-lg">Esta semana tienes que pagarle a:</div>
                <div className="text-sm opacity-90">{getDeudasSemana().map(d => d.nombre).join(', ')}</div>
              </div>
            </div>
          </div>
        )}

        {/* Resumen Ingresos y Gastos */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border-2 border-green-200">
            <div className="flex items-center gap-2 text-green-700 mb-2">
              <TrendingUp size={20} />
              <span className="font-medium">Ingresos (Este Mes)</span>
            </div>
            <div className="text-3xl font-bold text-green-700">${ingresos.toFixed(2)}</div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl p-6 border-2 border-red-200">
            <div className="flex items-center gap-2 text-red-700 mb-2">
              <TrendingDown size={20} />
              <span className="font-medium">Gastos (Este Mes)</span>
            </div>
            <div className="text-3xl font-bold text-red-700">${gastos.toFixed(2)}</div>
          </div>
        </div>

        {/* Balance, Deudas, Ahorro */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-xl p-4 text-center border-2 border-gray-100">
            <div className="text-sm text-gray-600 mb-1">Balance Total</div>
            <div className={`text-2xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${balance.toFixed(2)}
            </div>
            <div className="text-xs text-gray-500 mt-1">{balance >= 0 ? 'Positivo' : 'Negativo'}</div>
          </div>

          <div className="bg-white rounded-xl p-4 text-center border-2 border-gray-100">
            <div className="text-sm text-gray-600 mb-1">Deudas Semana</div>
            <div className="text-2xl font-bold text-gray-800">${getTotalDeudasSemana().toFixed(2)}</div>
            <div className="text-xs text-gray-500 mt-1">{getDeudasSemana().length} {getDeudasSemana().length === 1 ? 'deuda' : 'deudas'}</div>
          </div>

          <div className="bg-white rounded-xl p-4 text-center border-2 border-gray-100">
            <div className="text-sm text-gray-600 mb-1">Ahorro Total</div>
            <div className="text-2xl font-bold text-gray-800">${ahorro.toFixed(2)}</div>
            <div className="text-xs text-gray-500 mt-1">Activo</div>
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="bg-white rounded-2xl p-6 border-2 border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4 text-center">Acciones Rápidas</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => {
                setFormData({ ...formData, tipo: 'gasto' });
                setShowModal('gasto');
              }}
              className="bg-gradient-to-br from-red-500 to-red-600 text-white rounded-2xl p-6 flex flex-col items-center justify-center gap-3 hover:from-red-600 hover:to-red-700 transition-all shadow-lg"
            >
              <TrendingDown size={32} />
              <span className="font-bold text-lg">Registrar Gasto</span>
            </button>

            <button
              onClick={() => {
                setFormData({ ...formData, tipo: 'ingreso' });
                setShowModal('ingreso');
              }}
              className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl p-6 flex flex-col items-center justify-center gap-3 hover:from-green-600 hover:to-green-700 transition-all shadow-lg"
            >
              <TrendingUp size={32} />
              <span className="font-bold text-lg">Registrar Ingreso</span>
            </button>
          </div>

          <button
            onClick={() => setShowCamera(true)}
            className="w-full mt-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-2xl p-6 flex flex-col items-center justify-center gap-2 hover:from-purple-600 hover:to-purple-700 transition-all shadow-lg"
          >
            <Mic size={32} />
            <span className="font-bold text-lg">Registrar con IA</span>
            <span className="text-sm opacity-90">Toma foto del ticket</span>
          </button>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <button
              onClick={() => setShowModal('deudas')}
              className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl p-6 flex flex-col items-center justify-center gap-3 hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg"
            >
              <CreditCard size={28} />
              <span className="font-bold">Gestión de Deudas</span>
            </button>

            <button
              onClick={() => alert('Ahorro e inversión próximamente')}
              className="bg-gradient-to-br from-teal-500 to-teal-600 text-white rounded-2xl p-6 flex flex-col items-center justify-center gap-3 hover:from-teal-600 hover:to-teal-700 transition-all shadow-lg"
            >
              <PiggyBank size={28} />
              <span className="font-bold">Ahorro e Inversión</span>
              <span className="text-xs opacity-90">Proyecciones con IA</span>
            </button>
          </div>
        </div>

        {/* Historial de Transacciones */}
        {transacciones.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border-2 border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Historial Reciente</h2>
            <div className="space-y-3">
              {transacciones.slice(0, 10).map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      t.tipo === 'ingreso' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      {t.tipo === 'ingreso' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-800">{t.categoria}</div>
                      {t.descripcion && <div className="text-sm text-gray-600">{t.descripcion}</div>}
                      <div className="text-xs text-gray-500">{t.fecha}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`text-lg font-bold ${
                      t.tipo === 'ingreso' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {t.tipo === 'ingreso' ? '+' : '-'}${t.monto.toFixed(2)}
                    </div>
                    <button
                      onClick={() => eliminarTransaccion(t.id)}
                      className="text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal de Registro */}
      {showModal && showModal !== 'deudas' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">
                {showModal === 'gasto' ? 'Nuevo Gasto' : 'Nuevo Ingreso'}
              </h3>
              <button
                onClick={() => setShowModal(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <DollarSign className="inline" size={16} /> Monto *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.monto}
                  onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none text-lg"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Tag className="inline" size={16} /> Categoría *
                </label>
                <select
                  value={formData.categoria}
                  onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Selecciona una categoría</option>
                  {(showModal === 'gasto' ? categoriasGasto : categoriasIngreso).map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción
                </label>
                <input
                  type="text"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none"
                  placeholder="Opcional"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="inline" size={16} /> Fecha
                </label>
                <input
                  type="date"
                  value={formData.fecha}
                  onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowModal(null)}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={agregarTransaccion}
                  className={`flex-1 px-6 py-3 text-white rounded-xl font-semibold transition-colors ${
                    showModal === 'gasto'
                      ? 'bg-red-500 hover:bg-red-600'
                      : 'bg-green-500 hover:bg-green-600'
                  }`}
                >
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Cámara para IA */}
      {showCamera && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Escanear Ticket</h3>
              <button
                onClick={() => {
                  setShowCamera(false);
                  setCapturedImage(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            {analyzingReceipt ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-gray-600 font-medium">Analizando ticket con IA...</p>
                <p className="text-sm text-gray-500 mt-2">Esto puede tomar unos segundos</p>
              </div>
            ) : capturedImage ? (
              <div className="space-y-4">
                <img src={capturedImage} alt="Ticket capturado" className="w-full rounded-xl" />
                <div className="flex gap-3">
                  <button
                    onClick={() => setCapturedImage(null)}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Tomar otra foto
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="border-4 border-dashed border-purple-300 rounded-2xl p-12 text-center bg-purple-50">
                  <svg className="mx-auto h-16 w-16 text-purple-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <p className="text-gray-700 font-medium mb-2">Toma una foto de tu ticket</p>
                  <p className="text-sm text-gray-500 mb-6">La IA extraerá automáticamente el monto, fecha y categoría</p>
                  
                  <label className="inline-block">
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleCameraCapture}
                      className="hidden"
                    />
                    <span className="cursor-pointer bg-gradient-to-r from-purple-500 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-purple-600 hover:to-purple-700 transition-all inline-flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Abrir Cámara
                    </span>
                  </label>
                </div>

                <div className="text-center">
                  <p className="text-xs text-gray-500">
                    💡 Tip: Asegúrate de que el ticket esté bien iluminado y el texto sea legible
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de Gestión de Deudas */}
      {showModal === 'deudas' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-4xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6 sticky top-0 bg-white pb-4 border-b">
              <h3 className="text-2xl font-bold text-gray-800">Gestión de Deudas</h3>
              <button
                onClick={() => {
                  setShowModal(null);
                  setDeudaForm({
                    nombre: '',
                    saldoTotal: '',
                    fechaLimite: '',
                    pagoMinimo: '',
                    mesesSinIntereses: false,
                    tieneIntereses: false,
                    tasaInteres: '',
                    cantidadPagar: '',
                    tipoDeuda: '',
                    periodicidad: 'Mensual'
                  });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            {/* Lista de Deudas */}
            {deudas.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-bold text-gray-800">Mis Deudas</h4>
                  <select className="px-3 py-2 border-2 border-gray-200 rounded-lg text-sm">
                    <option>Ordenar por: Fecha de Pago</option>
                    <option>Monto</option>
                    <option>Nombre</option>
                  </select>
                </div>

                <div className="space-y-3">
                  {deudas
                    .sort((a, b) => new Date(a.fechaLimite) - new Date(b.fechaLimite))
                    .map((deuda) => {
                      const diasFaltantes = calcularDiasFaltantes(deuda.fechaLimite);
                      const isUrgente = diasFaltantes >= 0 && diasFaltantes <= 7;
                      
                      return (
                        <div
                          key={deuda.id}
                          className={`p-4 rounded-xl border-2 ${
                            isUrgente ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h5 className="text-lg font-bold text-gray-800">{deuda.nombre}</h5>
                                <span className="text-xs px-2 py-1 bg-gray-200 rounded-full text-gray-700">
                                  {deuda.tipoDeuda.replace('_', ' ')}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                <div>
                                  <span className="text-gray-600">Saldo actual:</span>
                                  <span className="font-semibold text-gray-800 ml-2">${deuda.saldoActual.toFixed(2)}</span>
                                </div>
                                <div>
                                  <span className="text-gray-600">Siguiente pago:</span>
                                  <span className={`font-semibold ml-2 ${isUrgente ? 'text-red-600' : 'text-orange-600'}`}>
                                    ${deuda.cantidadPagar.toFixed(2)}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-gray-600">Fecha límite:</span>
                                  <span className="font-semibold text-gray-800 ml-2">
                                    {new Date(deuda.fechaLimite).toLocaleDateString('es-MX', { 
                                      day: 'numeric', 
                                      month: 'long' 
                                    })}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-gray-600">Faltan:</span>
                                  <span className={`font-semibold ml-2 ${
                                    diasFaltantes < 0 ? 'text-red-600' : 
                                    isUrgente ? 'text-red-600' : 'text-gray-800'
                                  }`}>
                                    {diasFaltantes < 0 ? 'Vencida' : `${diasFaltantes} días`}
                                  </span>
                                </div>
                              </div>
                              {deuda.mesesSinIntereses && (
                                <div className="mt-2 text-xs text-green-600 font-medium">✓ Meses Sin Intereses</div>
                              )}
                              {deuda.tieneIntereses && (
                                <div className="mt-2 text-xs text-orange-600 font-medium">
                                  Tasa de interés: {deuda.tasaInteres}%
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => eliminarDeuda(deuda.id)}
                              className="text-gray-400 hover:text-red-600 transition-colors ml-4"
                            >
                              <X size={20} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Formulario Nueva Deuda */}
            <div className="border-t pt-6">
              <button
                onClick={() => {
                  const form = document.getElementById('nueva-deuda-form');
                  form.style.display = form.style.display === 'none' ? 'block' : 'none';
                }}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 rounded-xl font-semibold hover:from-orange-600 hover:to-orange-700 transition-all mb-4 flex items-center justify-center gap-2"
              >
                <Plus size={20} />
                Añadir Nueva Deuda
              </button>

              <div id="nueva-deuda-form" style={{ display: 'none' }} className="space-y-4">
                <h4 className="text-lg font-bold text-gray-800 mb-4">Nueva Deuda</h4>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de la deuda *
                  </label>
                  <input
                    type="text"
                    value={deudaForm.nombre}
                    onChange={(e) => setDeudaForm({ ...deudaForm, nombre: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none"
                    placeholder="Ej: Banco BBVA, Amazon, Tío Juan"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Saldo total actual *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={deudaForm.saldoTotal}
                      onChange={(e) => setDeudaForm({ ...deudaForm, saldoTotal: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fecha límite del próximo pago *
                    </label>
                    <input
                      type="date"
                      value={deudaForm.fechaLimite}
                      onChange={(e) => setDeudaForm({ ...deudaForm, fechaLimite: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pago mínimo (opcional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={deudaForm.pagoMinimo}
                    onChange={(e) => setDeudaForm({ ...deudaForm, pagoMinimo: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none"
                    placeholder="Se calculará automáticamente"
                  />
                  <p className="text-xs text-gray-500 mt-1">Si no especificas un pago mínimo, se calculará automáticamente</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-4 border-2 border-gray-200 rounded-xl">
                    <label className="text-sm font-medium text-gray-700">¿Es a Meses Sin Intereses?</label>
                    <button
                      onClick={() => setDeudaForm({ ...deudaForm, mesesSinIntereses: !deudaForm.mesesSinIntereses })}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        deudaForm.mesesSinIntereses ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                        deudaForm.mesesSinIntereses ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 border-2 border-gray-200 rounded-xl">
                    <label className="text-sm font-medium text-gray-700">¿Tiene tasa de interés?</label>
                    <button
                      onClick={() => setDeudaForm({ ...deudaForm, tieneIntereses: !deudaForm.tieneIntereses })}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        deudaForm.tieneIntereses ? 'bg-orange-500' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                        deudaForm.tieneIntereses ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>

                {deudaForm.tieneIntereses && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tasa de interés (%)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={deudaForm.tasaInteres}
                      onChange={(e) => setDeudaForm({ ...deudaForm, tasaInteres: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none"
                      placeholder="0.00"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cantidad que quiero pagar (opcional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={deudaForm.cantidadPagar}
                    onChange={(e) => setDeudaForm({ ...deudaForm, cantidadPagar: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none"
                    placeholder="0.00"
                  />
                  <p className="text-xs text-gray-500 mt-1">Si no especificas una cantidad, se usará el pago mínimo o MSI</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de deuda *
                    </label>
                    <select
                      value={deudaForm.tipoDeuda}
                      onChange={(e) => setDeudaForm({ ...deudaForm, tipoDeuda: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none"
                    >
                      <option value="">Selecciona el tipo de deuda</option>
                      {tiposDeuda.map((tipo) => (
                        <option key={tipo} value={tipo}>
                          {tipo.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Periodicidad del pago *
                    </label>
                    <select
                      value={deudaForm.periodicidad}
                      onChange={(e) => setDeudaForm({ ...deudaForm, periodicidad: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none"
                    >
                      <option value="Semanal">Semanal</option>
                      <option value="Quincenal">Quincenal</option>
                      <option value="Mensual">Mensual</option>
                      <option value="Bimestral">Bimestral</option>
                      <option value="Trimestral">Trimestral</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      document.getElementById('nueva-deuda-form').style.display = 'none';
                      setDeudaForm({
                        nombre: '',
                        saldoTotal: '',
                        fechaLimite: '',
                        pagoMinimo: '',
                        mesesSinIntereses: false,
                        tieneIntereses: false,
                        tasaInteres: '',
                        cantidadPagar: '',
                        tipoDeuda: '',
                        periodicidad: 'Mensual'
                      });
                    }}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={agregarDeuda}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-semibold hover:from-orange-600 hover:to-orange-700 transition-colors"
                  >
                    Guardar Deuda
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}export default App;
