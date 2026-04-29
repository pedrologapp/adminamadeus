import { useState, useEffect } from 'react';
import './App.css';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Separator } from './components/ui/separator';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { supabase } from './supabaseClient';

import { 
  MapPin, 
  Clock, 
  Calendar, 
  Users, 
  CreditCard, 
  FileText, 
  Phone, 
  Mail,
  Heart,
  Gift,
  IceCream,
  CheckCircle,
  ArrowRight,
  User,
  X,
  Plus,
  Minus,
  UserPlus,
  Utensils,
  XCircle,
  AlertTriangle,
  Search,
  Filter,
  Flower2,
  Cake,
  LogOut,
  Lock,
  Banknote,
  Smartphone,
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';

function AdminApp() {
  // ⚙️ CONFIGURAÇÃO
  const SERIES_DISPONIVEIS = ['Grupo IV','Grupo V', 'Maternal(3)', 'Maternalzinho(2)', '1º Ano', '2º Ano', '3º Ano', '4º Ano', '5º Ano','6º Ano','7º Ano','8º Ano','9º Ano'];

  // ============================================
  // VALORES DAS SENHAS
  // ============================================
  const PRECO_MAE = 80.0;
  const PRECO_EXTRA = 40.0;

  // ============================================
  // ESTADOS DE AUTENTICAÇÃO
  // ============================================
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Verificar sessão ao carregar
  useEffect(() => {
    // Pega sessão atual
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    // Listener para mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Função de login
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });

      if (error) {
        setLoginError(
          error.message === 'Invalid login credentials'
            ? 'E-mail ou senha incorretos'
            : 'Erro ao fazer login. Tente novamente.'
        );
      }
    } catch (err) {
      console.error('Erro no login:', err);
      setLoginError('Erro ao fazer login. Tente novamente.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Função de logout
  const handleLogout = async () => {
    if (window.confirm('Deseja realmente sair do painel?')) {
      await supabase.auth.signOut();
    }
  };

  // Estados para o formulário
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    studentName: '',
    studentGrade: '',
    studentClass: '',
    parentName: '',
    cpf: '',
    email: '',
    phone: '',
    phoneConfirm: '',
    paymentMethod: 'dinheiro',  // dinheiro | pix_secretaria | maquineta
    senhasMae: 1,
    senhasExtras: 0
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [inscriptionSuccess, setInscriptionSuccess] = useState(false);
  const [protocoloBaixa, setProtocoloBaixa] = useState(null);
  
  // Estados para validação de CPF
  const [cpfError, setCpfError] = useState('');
  const [cpfValid, setCpfValid] = useState(false);

  // Estados para validação de telefone
  const [phoneError, setPhoneError] = useState('');
  const [phoneValid, setPhoneValid] = useState(false);

  // Estados para busca de alunos no Supabase
  const [studentSearch, setStudentSearch] = useState('');
  const [studentsList, setStudentsList] = useState([]);
  const [showStudentDropdown, setShowStudentDropdown] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  const [selectedSerie, setSelectedSerie] = useState('');

  // Função para validar CPF
  const validarCPF = (cpf) => {
    cpf = cpf.replace(/[^\d]/g, '');
    if (cpf.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(cpf)) return false;
    let soma = 0;
    let resto;
    for (let i = 1; i <= 9; i++) {
      soma += parseInt(cpf.substring(i-1, i)) * (11 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.substring(9, 10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) {
      soma += parseInt(cpf.substring(i-1, i)) * (12 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.substring(10, 11))) return false;
    return true;
  };

  // Formata telefone: (84) 99999-9999
  const formatarTelefone = (value) => {
    return value
      .replace(/\D/g, '')
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .replace(/(-\d{4})\d+?$/, '$1');
  };

  const telDigits = (v) => (v || '').replace(/\D/g, '');

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const showInscricaoForm = () => {
    setShowForm(true);
    setTimeout(() => {
      document.getElementById('formulario-baixa')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Função para buscar alunos no Supabase
  const searchStudents = async (searchTerm) => {
    if (searchTerm.length < 2) {
      setStudentsList([]);
      setShowStudentDropdown(false);
      return;
    }

    setIsSearching(true);
    try {
      let query = supabase
        .from('alunos')
        .select('*')
        .ilike('nome_completo', `%${searchTerm}%`);
      
      if (selectedSerie) {
        query = query.eq('serie', selectedSerie);
      }

      const { data, error } = await query
        .order('nome_completo')
        .limit(10);

      if (error) throw error;
      
      setStudentsList(data || []);
      setShowStudentDropdown(data && data.length > 0);
    } catch (error) {
      console.error('Erro ao buscar alunos:', error);
      setStudentsList([]);
      setShowStudentDropdown(false);
    } finally {
      setIsSearching(false);
    }
  };

  const selectStudent = (student) => {
    setSelectedStudent(student);
    setFormData(prev => ({
      ...prev,
      studentName: student.nome_completo,
      studentGrade: student.serie,
      studentClass: student.turma
    }));
    setStudentSearch(student.nome_completo);
    setShowStudentDropdown(false);
    setStudentsList([]);
  };

  const handleStudentSearchChange = (e) => {
    const value = e.target.value;
    setStudentSearch(value);
    searchStudents(value);
    
    if (!value) {
      setSelectedStudent(null);
      setFormData(prev => ({
        ...prev,
        studentName: '',
        studentGrade: '',
        studentClass: ''
      }));
      setShowStudentDropdown(false);
    }
  };

  const clearStudentSelection = () => {
    setSelectedStudent(null);
    setStudentSearch('');
    setFormData(prev => ({
      ...prev,
      studentName: '',
      studentGrade: '',
      studentClass: ''
    }));
    setShowStudentDropdown(false);
    setStudentsList([]);
  };

  // ============================================
  // CÁLCULO DE PREÇO (sem taxas - pagamento presencial)
  // ============================================
  const calculatePrice = () => {
    const totalSenhas = (formData.senhasMae || 0) + (formData.senhasExtras || 0);
    const valorBase = (formData.senhasMae * PRECO_MAE) + (formData.senhasExtras * PRECO_EXTRA);
    return { valorBase, valorTotal: valorBase, totalSenhas };
  };

  const { valorBase, valorTotal, totalSenhas } = calculatePrice();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'cpf') {
      const cpfValue = value
        .replace(/\D/g, '')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');

      setFormData(prev => ({ ...prev, [name]: cpfValue }));
      
      const cpfSemMascara = cpfValue.replace(/[^\d]/g, '');
      
      if (cpfSemMascara.length === 0) {
        setCpfError('');
        setCpfValid(false);
      } else if (cpfSemMascara.length < 11) {
        setCpfError('CPF deve ter 11 dígitos');
        setCpfValid(false);
      } else if (cpfSemMascara.length === 11) {
        if (validarCPF(cpfSemMascara)) {
          setCpfError('');
          setCpfValid(true);
        } else {
          setCpfError('CPF inválido. Verifique os números digitados.');
          setCpfValid(false);
        }
      }

    } else if (name === 'phone') {
      const formatted = formatarTelefone(value);
      setFormData(prev => ({ ...prev, phone: formatted }));
      const digits = telDigits(formatted);

      if (!digits) {
        setPhoneError(''); setPhoneValid(false); return;
      }
      if (digits.length < 11) {
        setPhoneError('Telefone deve ter 11 dígitos com DDD'); setPhoneValid(false); return;
      }
      const confirmDigits = telDigits(formData.phoneConfirm);
      if (confirmDigits && confirmDigits !== digits) {
        setPhoneError('Os telefones não coincidem'); setPhoneValid(false);
      } else if (confirmDigits && confirmDigits === digits) {
        setPhoneError(''); setPhoneValid(true);
      } else {
        setPhoneError(''); setPhoneValid(false);
      }

    } else if (name === 'phoneConfirm') {
      const formatted = formatarTelefone(value);
      setFormData(prev => ({ ...prev, phoneConfirm: formatted }));
      const digits = telDigits(formatted);
      const originalDigits = telDigits(formData.phone);

      if (!digits) {
        setPhoneError(''); setPhoneValid(false); return;
      }
      if (digits !== originalDigits) {
        setPhoneError('Os telefones não coincidem'); setPhoneValid(false);
      } else if (digits.length === 11) {
        setPhoneError(''); setPhoneValid(true);
      }

    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const validateForm = () => {
    if (!selectedStudent) {
      alert('Por favor, selecione um aluno da lista.');
      return false;
    }

    if (totalSenhas === 0) {
      alert('Por favor, selecione pelo menos uma senha (Mãe ou Extra).');
      return false;
    }

    const cpfSemMascara = formData.cpf.replace(/[^\d]/g, '');
    if (!cpfSemMascara || cpfSemMascara.length !== 11) {
      alert('Por favor, preencha um CPF válido.');
      return false;
    }
    if (!validarCPF(cpfSemMascara)) {
      alert('CPF inválido. Verifique os números digitados.');
      return false;
    }

    if (telDigits(formData.phone).length < 11) {
      alert('Por favor, preencha um WhatsApp válido com DDD.');
      return false;
    }
    if (telDigits(formData.phone) !== telDigits(formData.phoneConfirm)) {
      alert('Os telefones não coincidem. Verifique e tente novamente.');
      return false;
    }

    if (!formData.paymentMethod) {
      alert('Selecione a forma de pagamento recebida na secretaria.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    // Confirmação extra antes de dar baixa
    const formaPagamentoLabel = {
      dinheiro: 'Dinheiro',
      pix_secretaria: 'PIX da Secretaria',
      maquineta: 'Maquineta (Cartão)'
    }[formData.paymentMethod];

    const confirmacao = window.confirm(
      `⚠️ CONFIRMAR BAIXA DE PAGAMENTO\n\n` +
      `Aluno: ${formData.studentName}\n` +
      `Responsável: ${formData.parentName}\n` +
      `Forma: ${formaPagamentoLabel}\n` +
      `Valor: R$ ${valorTotal.toFixed(2).replace('.', ',')}\n\n` +
      `Confirma que o pagamento foi recebido?`
    );

    if (!confirmacao) return;

    setIsProcessing(true);

    try {  
      const response = await fetch('https://webhook.escolaamadeus.com/webhook/amadeuseventos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentName: formData.studentName,
          studentGrade: formData.studentGrade,
          studentClass: formData.studentClass,
          parentName: formData.parentName,
          cpf: formData.cpf,
          email: formData.email,
          phone: formData.phone,
          paymentMethod: formData.paymentMethod, // dinheiro | pix_secretaria | maquineta
          installments: 1,
          senhasMae: formData.senhasMae,
          senhasExtras: formData.senhasExtras,
          ticketQuantity: totalSenhas,
          amount: valorTotal,
          timestamp: new Date().toISOString(),
          event: 'Amadeus-diadasmaes',
          // Campos exclusivos da baixa presencial
          origem: 'secretaria',
          status_pagamento: 'pago',
          baixa_manual: true,
          atendente_email: session?.user?.email || 'desconhecido',
          atendente_id: session?.user?.id || null
        })
      });

      if (response.ok) {
        const responseData = await response.json();
        console.log('Resposta do n8n:', responseData);
        
        if (responseData.success === false) {
          alert(responseData.message || 'Erro ao processar baixa. Tente novamente.');
          return;
        }
        
        setProtocoloBaixa(responseData.protocolo || responseData.id || `BAIXA-${Date.now()}`);
        setInscriptionSuccess(true);
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Erro ao enviar dados para o servidor');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao processar baixa. Tente novamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Limpar formulário para nova baixa
  const novaBaixa = () => {
    setFormData({
      studentName: '',
      studentGrade: '',
      studentClass: '',
      parentName: '',
      cpf: '',
      email: '',
      phone: '',
      phoneConfirm: '',
      paymentMethod: 'dinheiro',
      senhasMae: 1,
      senhasExtras: 0
    });
    setSelectedStudent(null);
    setStudentSearch('');
    setCpfError('');
    setCpfValid(false);
    setPhoneError('');
    setPhoneValid(false);
    setInscriptionSuccess(false);
    setProtocoloBaixa(null);
    setShowForm(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ============================================
  // TELA DE LOADING DA AUTENTICAÇÃO
  // ============================================
  if (authLoading) {
    return (
      <div className="min-h-screen bg-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-pink-700">Carregando painel...</p>
        </div>
      </div>
    );
  }

  // ============================================
  // TELA DE LOGIN
  // ============================================
  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-rose-50 to-pink-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-pink-200 shadow-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 p-4 bg-pink-100 rounded-full w-fit">
              <ShieldCheck className="h-12 w-12 text-pink-600" />
            </div>
            <CardTitle className="text-2xl text-pink-800">Painel da Secretaria</CardTitle>
            <CardDescription>
              Acesso restrito — Escola Amadeus
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="loginEmail">E-mail</Label>
                <Input
                  id="loginEmail"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  placeholder="seu@email.com"
                  autoComplete="email"
                />
              </div>
              <div>
                <Label htmlFor="loginPassword">Senha</Label>
                <div className="relative">
                  <Input
                    id="loginPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    placeholder="Sua senha"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-pink-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start">
                  <AlertTriangle className="h-4 w-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-red-700">{loginError}</p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-pink-600 hover:bg-pink-700 text-white py-6 text-base font-bold"
                disabled={isLoggingIn}
              >
                {isLoggingIn ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Entrando...
                  </>
                ) : (
                  <>
                    <Lock className="mr-2 h-4 w-4" />
                    ENTRAR NO PAINEL
                  </>
                )}
              </Button>

              <p className="text-xs text-center text-gray-500 mt-4">
                Esqueceu a senha? Entre em contato com a coordenação.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ============================================
  // TELA DE SUCESSO DA BAIXA
  // ============================================
  if (inscriptionSuccess) {
    const formaPagamentoLabel = {
      dinheiro: 'Dinheiro',
      pix_secretaria: 'PIX da Secretaria',
      maquineta: 'Maquineta (Cartão)'
    }[formData.paymentMethod];

    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-green-200 shadow-xl">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 p-4 bg-green-100 rounded-full w-fit">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
            <CardTitle className="text-2xl text-green-700">Baixa Realizada!</CardTitle>
            <CardDescription>Pagamento registrado com sucesso</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-green-50 rounded-lg border border-green-200 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Aluno:</span>
                <span className="font-semibold">{formData.studentName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Responsável:</span>
                <span className="font-semibold">{formData.parentName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Senhas Mãe:</span>
                <span className="font-semibold">{formData.senhasMae}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Senhas Extras:</span>
                <span className="font-semibold">{formData.senhasExtras}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Forma:</span>
                <span className="font-semibold">{formaPagamentoLabel}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="font-bold text-gray-800">Total Recebido:</span>
                <span className="font-bold text-green-700" translate="no">
                  R$ {valorTotal.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>

            {protocoloBaixa && (
              <div className="p-3 bg-gray-50 rounded border text-center">
                <p className="text-xs text-gray-500">Protocolo</p>
                <p className="text-sm font-mono font-bold text-gray-700">{protocoloBaixa}</p>
              </div>
            )}

            <div className="p-3 bg-blue-50 rounded border border-blue-200 text-center">
              <p className="text-xs text-blue-700">
                📲 O QR Code do ingresso será enviado para:
              </p>
              <p className="text-sm font-bold text-blue-800 mt-1" translate="no">
                {formData.phone}
              </p>
            </div>

            <Button
              onClick={novaBaixa}
              className="w-full bg-pink-600 hover:bg-pink-700 text-white py-5 text-base font-bold"
            >
              <Plus className="mr-2 h-5 w-5" />
              REGISTRAR NOVA BAIXA
            </Button>

            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sair do Painel
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ============================================
  // PAINEL PRINCIPAL (USUÁRIO LOGADO)
  // ============================================
  return (
    <div className="min-h-screen smooth-scroll">
      <header className="fixed top-0 w-full bg-white/95 backdrop-blur-sm z-50 border-b">
        <nav className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="h-6 w-6 text-pink-700" />
              <h1 className="text-xl font-bold text-pink-800">
                Painel Secretaria
                <span className="hidden sm:inline text-sm font-normal text-gray-500 ml-2">
                  | Escola Amadeus
                </span>
              </h1>
            </div>
            <div className="flex items-center space-x-3">
              <span className="hidden md:inline text-sm text-gray-600">
                <User className="inline h-4 w-4 mr-1" />
                {session.user.email}
              </span>
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="border-pink-300 text-pink-700 hover:bg-pink-50"
              >
                <LogOut className="h-4 w-4 mr-1" />
                Sair
              </Button>
            </div>
          </div>
        </nav>
      </header>

      {/* HERO SIMPLIFICADO PARA SECRETARIA */}
      <section className="hero-section min-h-[60vh] flex items-center justify-center text-white relative bg-gradient-to-br from-pink-500 via-rose-500 to-pink-600 pt-20">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="text-center z-10 max-w-4xl mx-auto px-4">
          <div className="flex justify-center mb-4">
            <Heart className="h-16 w-16 text-white animate-pulse" fill="white" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Dia das Mães — Baixa Presencial
          </h1>
          <p className="text-xl md:text-2xl mb-2 opacity-95 italic">
            Registro de pagamentos recebidos na secretaria
          </p>
          <p className="text-base opacity-90 mb-8">
            Escola Amadeus — Comemoração das Mamães
          </p>
          <Button 
            size="lg" 
            className="bg-white text-pink-600 hover:bg-pink-50 px-8 py-3 font-bold"
            onClick={() => scrollToSection("baixa")}
          >
            <Plus className="mr-2 h-5 w-5" />
            Registrar Nova Baixa
          </Button>
          <div className="mt-12 flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-8 text-sm">
            <div className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              <span translate="no">16 de Maio de 2026 (Sábado)</span>
            </div>
            <div className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              <span translate="no">15h</span>
            </div>
            <div className="flex items-center">
              <MapPin className="h-5 w-5 mr-2" />
              Novo Auditório
            </div>
          </div>
        </div>
      </section>

      {/* INFORMAÇÕES DO EVENTO */}
      <section id="itinerario" className="section-padding bg-pink-50/50 py-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-pink-800">Informações do Evento</h2>
            <p className="text-lg text-muted-foreground">
              Detalhes da comemoração para conferência
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="card-hover border-pink-100">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-pink-100 rounded-full w-fit">
                  <Calendar className="h-8 w-8 text-pink-600" />
                </div>
                <CardTitle>Data</CardTitle>
                <CardDescription translate="no">16 de Maio de 2026</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-center" translate="no">Sábado</p>
              </CardContent>
            </Card>
            <Card className="card-hover border-pink-100">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-pink-100 rounded-full w-fit">
                  <Clock className="h-8 w-8 text-pink-600" />
                </div>
                <CardTitle>Horário</CardTitle>
                <CardDescription translate="no">15h</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-center">Tarde de comemoração</p>
              </CardContent>
            </Card>
            <Card className="card-hover border-pink-100">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-pink-100 rounded-full w-fit">
                  <MapPin className="h-8 w-8 text-pink-600" />
                </div>
                <CardTitle>Local</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-center font-semibold">Novo Auditório</p>
                <p className="text-xs text-center text-muted-foreground mt-1">
                  Escola Amadeus
                </p>
              </CardContent>
            </Card>
            <Card className="card-hover border-pink-100">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-pink-100 rounded-full w-fit">
                  <AlertTriangle className="h-8 w-8 text-pink-600" />
                </div>
                <CardTitle>Prazo de Inscrição</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-center font-semibold text-pink-700" translate="no">
                  Até 11/05/2026
                </p>
                <p className="text-xs text-center text-muted-foreground mt-1">
                  Após essa data não receberemos pagamentos
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* TABELA DE VALORES + FORMULÁRIO */}
      <section id="baixa" className="section-padding bg-pink-50/30 py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-pink-800">Registrar Baixa de Pagamento</h2>
            <p className="text-lg text-muted-foreground">
              Use este formulário para dar baixa em pagamentos recebidos presencialmente
            </p>
          </div>

          <Card className="mb-8 border-pink-200">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-pink-700">Tabela de Valores</CardTitle>
              <CardDescription>Confira os valores cobrados</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-pink-100 rounded-lg border-2 border-pink-300 text-center">
                  <Heart className="h-8 w-8 text-pink-600 mx-auto mb-2" fill="currentColor" />
                  <h4 className="font-bold text-pink-800">Mãe</h4>
                  <p className="text-2xl font-bold text-pink-700 mt-2" translate="no">R$ 80,00</p>
                  <p className="text-xs text-pink-600 mt-1">por mãe</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg border-2 border-green-300 text-center">
                  <Users className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <h4 className="font-bold text-green-800">Filhos(as)</h4>
                  <p className="text-2xl font-bold text-green-700 mt-2">GRÁTIS</p>
                  <p className="text-xs text-green-600 mt-1">isentos</p>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-300 text-center">
                  <UserPlus className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <h4 className="font-bold text-blue-800">Senha Extra</h4>
                  <p className="text-2xl font-bold text-blue-700 mt-2" translate="no">R$ 40,00</p>
                  <p className="text-xs text-blue-600 mt-1">parentes convidados</p>
                </div>
              </div>
              
              <Separator className="my-6" />
              
              <div className="text-center">
                {!showForm ? (
                  <Button 
                    size="lg" 
                    className="bg-pink-600 hover:bg-pink-700 px-8 py-3 text-white"
                    onClick={showInscricaoForm}
                  >
                    <Plus className="mr-2 h-5 w-5" />
                    Iniciar Nova Baixa
                  </Button>
                ) : (
                  <Button 
                    size="lg" 
                    variant="outline"
                    className="px-8 py-3 border-pink-300"
                    onClick={() => setShowForm(false)}
                  >
                    <X className="mr-2 h-4 w-4" />
                    Fechar Formulário
                  </Button>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  {!showForm 
                    ? 'Preencha os dados do aluno e a forma de pagamento recebida' 
                    : 'Clique acima para fechar o formulário'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* FORMULÁRIO DE BAIXA */}
          {showForm && (
            <Card id="formulario-baixa" className="border-pink-300 bg-pink-50/30">
              <CardHeader>
                <CardTitle className="flex items-center text-pink-800">
                  <ShieldCheck className="mr-2 h-5 w-5" />
                  Formulário de Baixa Presencial
                </CardTitle>
                <CardDescription>
                  Preencha todos os dados do aluno e do pagamento recebido
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {/* BUSCA DE ALUNO */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <Search className="mr-2 h-5 w-5" />
                      Buscar Aluno (Filho/Filha)
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="relative">
                        <Label htmlFor="studentSearch">Digite o nome do aluno *</Label>
                        <Input
                          id="studentSearch"
                          name="studentSearch"
                          value={studentSearch}
                          onChange={handleStudentSearchChange}
                          onFocus={() => studentsList.length > 0 && setShowStudentDropdown(true)}
                          required
                          placeholder="Digite pelo menos 2 letras para buscar..."
                          autoComplete="off"
                          className={selectedStudent ? 'border-green-500 bg-green-50' : ''}
                        />
                        
                        {isSearching && (
                          <div className="absolute right-3 top-9">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-pink-600"></div>
                          </div>
                        )}
                        
                        {selectedStudent && (
                          <div className="mt-2 p-3 bg-green-100 rounded border border-green-300 flex items-center justify-between">
                            <div>
                              <span className="text-sm text-green-800 font-medium block">
                                ✓ Aluno selecionado: {selectedStudent.nome_completo}
                              </span>
                              <span className="text-xs text-green-700">
                                {selectedStudent.serie} - Turma {selectedStudent.turma}
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={clearStudentSelection}
                              className="h-8 text-red-600 hover:text-red-800 hover:bg-red-50"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        )}

                        {showStudentDropdown && studentsList.length > 0 && !selectedStudent && (
                          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                            {studentsList.map((student) => (
                              <div
                                key={student.id}
                                onClick={() => selectStudent(student)}
                                className="p-3 hover:bg-pink-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                              >
                                <div className="font-medium text-sm">{student.nome_completo}</div>
                                <div className="text-xs text-gray-600 mt-1">
                                  {student.serie} - Turma {student.turma}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {studentSearch.length >= 2 && studentsList.length === 0 && !selectedStudent && !isSearching && (
                          <div className="mt-2 p-3 bg-yellow-50 rounded border border-yellow-200">
                            <p className="text-sm text-yellow-800 flex items-center">
                              <AlertTriangle className="h-4 w-4 mr-2" />
                              Nenhum aluno encontrado. Verifique o nome digitado.
                            </p>
                          </div>
                        )}

                        {studentSearch.length < 2 && studentSearch.length > 0 && (
                          <p className="text-xs text-gray-500 mt-1">
                            Digite pelo menos 2 letras para buscar
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="studentGrade">Série do Aluno *</Label>
                          <Input
                            id="studentGrade"
                            name="studentGrade"
                            value={formData.studentGrade}
                            disabled
                            className="bg-gray-100 cursor-not-allowed"
                            placeholder="Será preenchido automaticamente"
                          />
                        </div>
                        <div>
                          <Label htmlFor="studentClass">Turma do Aluno *</Label>
                          <Input
                            id="studentClass"
                            name="studentClass"
                            value={formData.studentClass}
                            disabled
                            className="bg-gray-100 cursor-not-allowed"
                            placeholder="Será preenchido automaticamente"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* DADOS DO RESPONSÁVEL */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <Mail className="mr-2 h-5 w-5" />
                      Dados do Responsável
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="parentName">Nome do Responsável *</Label>
                        <Input
                          id="parentName"
                          name="parentName"
                          value={formData.parentName}
                          onChange={handleInputChange}
                          required
                          placeholder="Nome completo do responsável"
                        />
                      </div>

                      <div className="p-4 rounded-lg border-2 border-pink-200 bg-pink-50 space-y-3">
                        <p className="text-sm font-semibold text-pink-800 flex items-center">
                          <Phone className="h-4 w-4 mr-2 flex-shrink-0" />
                          📲 O QR Code do ingresso será enviado para este WhatsApp — confira com o(a) responsável!
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="phone">WhatsApp *</Label>
                            <Input
                              id="phone"
                              name="phone"
                              value={formData.phone}
                              onChange={handleInputChange}
                              required
                              placeholder="(84) 99999-9999"
                              maxLength="15"
                              className={
                                formData.phone && phoneError
                                  ? 'border-red-500 bg-red-50'
                                  : formData.phone && phoneValid
                                  ? 'border-green-500 bg-green-50'
                                  : ''
                              }
                            />
                          </div>
                          <div>
                            <Label htmlFor="phoneConfirm">Confirme o WhatsApp *</Label>
                            <Input
                              id="phoneConfirm"
                              name="phoneConfirm"
                              value={formData.phoneConfirm}
                              onChange={handleInputChange}
                              required
                              placeholder="(84) 99999-9999"
                              maxLength="15"
                              className={
                                formData.phoneConfirm && phoneError
                                  ? 'border-red-500 bg-red-50'
                                  : formData.phoneConfirm && phoneValid
                                  ? 'border-green-500 bg-green-50'
                                  : ''
                              }
                            />
                          </div>
                        </div>
                        {phoneError && (
                          <p className="text-red-600 text-sm font-medium flex items-center">
                            <span className="mr-1">⚠️</span> {phoneError}
                          </p>
                        )}
                        {phoneValid && (
                          <p className="text-green-700 text-sm font-medium flex items-center">
                            ✅ WhatsApp confirmado! O QR Code será enviado para <strong className="ml-1">{formData.phone}</strong>
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="email">E-mail *</Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            required
                            placeholder="responsavel@email.com"
                          />
                        </div>
                        <div>
                          <Label htmlFor="cpf">CPF do Responsável *</Label>
                          <Input
                            id="cpf"
                            name="cpf"
                            value={formData.cpf}
                            onChange={handleInputChange}
                            required
                            placeholder="000.000.000-00"
                            maxLength="14"
                            className={`${
                              formData.cpf && cpfError 
                                ? 'border-red-500 bg-red-50' 
                                : formData.cpf && cpfValid 
                                ? 'border-green-500 bg-green-50' 
                                : ''
                            }`}
                          />
                          {cpfError && (
                            <p className="text-red-500 text-sm mt-1 flex items-center">
                              <span className="mr-1">⚠️</span>
                              {cpfError}
                            </p>
                          )}
                          {cpfValid && !cpfError && (
                            <p className="text-green-600 text-sm mt-1 flex items-center">
                              <span className="mr-1">✅</span>
                              CPF válido
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* QUANTIDADE DE SENHAS */}
                  <div>
                    <h3 className="text-lg font-semibold mb-1 flex items-center">
                      <Users className="mr-2 h-5 w-5" />
                      Quantidade de Senhas
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Selecione a quantidade adquirida pelo(a) responsável. <strong>Filhos(as) da escola não pagam</strong>.
                    </p>

                    {/* SENHA DE MÃE */}
                    <div className="flex items-center justify-between bg-pink-50 border-2 border-pink-300 rounded-lg p-4 mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-pink-200 rounded-full">
                          <Heart className="h-5 w-5 text-pink-700" fill="currentColor" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-pink-800">Senha de Mãe</p>
                          <p className="text-xs text-pink-700" translate="no">R$ 80,00 por mãe</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0 rounded-full border-pink-400 text-pink-600 hover:bg-pink-100"
                          onClick={() => setFormData(prev => ({ ...prev, senhasMae: Math.max(0, prev.senhasMae - 1) }))}
                          disabled={formData.senhasMae <= 0}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="text-xl font-bold w-8 text-center text-pink-800">
                          {formData.senhasMae}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0 rounded-full border-pink-400 text-pink-600 hover:bg-pink-100"
                          onClick={() => setFormData(prev => ({ ...prev, senhasMae: prev.senhasMae + 1 }))}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* SENHA EXTRA */}
                    <div className="flex items-center justify-between bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-200 rounded-full">
                          <UserPlus className="h-5 w-5 text-blue-700" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-blue-800">Senha Extra</p>
                          <p className="text-xs text-blue-700" translate="no">R$ 40,00 por parente convidado</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0 rounded-full border-blue-400 text-blue-600 hover:bg-blue-100"
                          onClick={() => setFormData(prev => ({ ...prev, senhasExtras: Math.max(0, prev.senhasExtras - 1) }))}
                          disabled={formData.senhasExtras <= 0}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="text-xl font-bold w-8 text-center text-blue-800">
                          {formData.senhasExtras}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0 rounded-full border-blue-400 text-blue-600 hover:bg-blue-100"
                          onClick={() => setFormData(prev => ({ ...prev, senhasExtras: prev.senhasExtras + 1 }))}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {totalSenhas === 0 && (
                      <p className="text-xs text-red-600 mt-2 flex items-center">
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        Selecione pelo menos uma senha para continuar
                      </p>
                    )}
                  </div>

                  {/* FORMA DE PAGAMENTO RECEBIDO */}
                  <div>
                    <h3 className="text-lg font-semibold mb-1 flex items-center">
                      <Banknote className="mr-2 h-5 w-5" />
                      Forma de Pagamento Recebido*
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Selecione como o(a) responsável efetuou o pagamento na secretaria
                    </p>
                    
                    <div className="space-y-3">
                      {/* DINHEIRO */}
                      <div 
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          formData.paymentMethod === 'dinheiro' 
                            ? 'border-green-500 bg-green-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setFormData(prev => ({ ...prev, paymentMethod: 'dinheiro' }))}
                      >
                        <div className="flex items-center">
                          <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                            formData.paymentMethod === 'dinheiro' ? 'border-green-500 bg-green-500' : 'border-gray-300'
                          }`}>
                            {formData.paymentMethod === 'dinheiro' && (
                              <div className="w-full h-full rounded-full bg-green-500"></div>
                            )}
                          </div>
                          <Banknote className="h-6 w-6 text-green-700 mr-2" />
                          <div className="flex-1">
                            <span className="text-base font-bold text-green-800">Dinheiro</span>
                            <p className="text-xs text-gray-600">Pagamento em espécie recebido na secretaria</p>
                          </div>
                        </div>
                      </div>

                      {/* PIX SECRETARIA */}
                      <div 
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          formData.paymentMethod === 'pix_secretaria' 
                            ? 'border-blue-500 bg-blue-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setFormData(prev => ({ ...prev, paymentMethod: 'pix_secretaria' }))}
                      >
                        <div className="flex items-center">
                          <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                            formData.paymentMethod === 'pix_secretaria' ? 'border-blue-500 bg-blue-500' : 'border-gray-300'
                          }`}>
                            {formData.paymentMethod === 'pix_secretaria' && (
                              <div className="w-full h-full rounded-full bg-blue-500"></div>
                            )}
                          </div>
                          <Smartphone className="h-6 w-6 text-blue-700 mr-2" />
                          <div className="flex-1">
                            <span className="text-base font-bold text-blue-800">PIX da Secretaria</span>
                            <p className="text-xs text-gray-600">Transferência via PIX para a conta da secretaria</p>
                          </div>
                        </div>
                      </div>

                      {/* MAQUINETA */}
                      <div 
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          formData.paymentMethod === 'maquineta' 
                            ? 'border-purple-500 bg-purple-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setFormData(prev => ({ ...prev, paymentMethod: 'maquineta' }))}
                      >
                        <div className="flex items-center">
                          <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                            formData.paymentMethod === 'maquineta' ? 'border-purple-500 bg-purple-500' : 'border-gray-300'
                          }`}>
                            {formData.paymentMethod === 'maquineta' && (
                              <div className="w-full h-full rounded-full bg-purple-500"></div>
                            )}
                          </div>
                          <CreditCard className="h-6 w-6 text-purple-700 mr-2" />
                          <div className="flex-1">
                            <span className="text-base font-bold text-purple-800">Maquineta (Cartão)</span>
                            <p className="text-xs text-gray-600">Pagamento na maquineta da secretaria (débito ou crédito)</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* VALOR TOTAL */}
                  <div className="bg-pink-100 p-4 rounded-lg border border-pink-200">
                    <div className="text-center" translate="no">
                      <h4 className="text-lg font-bold text-pink-800 mb-1">Valor Total a Receber</h4>
                      <div className="text-sm text-gray-700 mb-1 space-y-1">
                        {formData.senhasMae > 0 && (
                          <div>
                            {formData.senhasMae} {formData.senhasMae === 1 ? 'Senha de Mãe' : 'Senhas de Mãe'} × R$ 80,00
                          </div>
                        )}
                        {formData.senhasExtras > 0 && (
                          <div>
                            {formData.senhasExtras} {formData.senhasExtras === 1 ? 'Senha Extra' : 'Senhas Extras'} × R$ 40,00
                          </div>
                        )}
                      </div>
                      <div className="text-3xl font-bold text-pink-900 mt-2">
                        R$ {valorTotal.toFixed(2).replace('.', ',')}
                      </div>
                      <div className="text-xs text-pink-600 mt-1">
                        (sem taxas — pagamento presencial)
                      </div>
                      <div className="mt-2 pt-2 border-t border-pink-300 text-xs text-pink-700 flex items-center justify-center">
                        <Heart className="h-3 w-3 mr-1" fill="currentColor" />
                        Filhos(as) da escola: entrada gratuita
                      </div>
                    </div>
                  </div>

                  {/* AVISO IMPORTANTE */}
                  <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg flex items-start">
                    <AlertTriangle className="h-5 w-5 text-yellow-700 mr-2 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-yellow-800">
                      <strong>Atenção:</strong> Confirme que o valor de <strong translate="no">R$ {valorTotal.toFixed(2).replace('.', ',')}</strong> foi efetivamente recebido antes de dar a baixa. Esta ação irá <strong>gerar o ingresso automaticamente</strong> e enviar o QR Code para o WhatsApp informado.
                    </div>
                  </div>

                  {/* BOTÃO DE BAIXA */}
                  <Button 
                    type="submit" 
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg font-bold"
                    disabled={isProcessing || !selectedStudent || !phoneValid || totalSenhas === 0}
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Registrando Baixa...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="mr-2 h-5 w-5" />
                        DAR BAIXA NO PAGAMENTO
                      </>
                    )}
                  </Button>

                  {!phoneValid && formData.phone && (
                    <p className="text-xs text-center text-red-500">
                      ⚠️ Confirme o WhatsApp corretamente para habilitar o botão
                    </p>
                  )}

                  {totalSenhas === 0 && (
                    <p className="text-xs text-center text-red-500">
                      ⚠️ Selecione pelo menos uma senha (Mãe ou Extra)
                    </p>
                  )}

                  <p className="text-xs text-center text-gray-600">
                    Atendente: <strong>{session.user.email}</strong>
                  </p>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <footer className="bg-pink-800 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <ShieldCheck className="h-6 w-6 mx-auto mb-2 text-pink-200" />
          <p className="text-sm">
            © 2026 Escola Centro Educacional Amadeus — Painel da Secretaria
          </p>
          <p className="text-xs mt-2 opacity-80" translate="no">
            Comemoração do Dia das Mães - 16 de Maio de 2026 - Novo Auditório
          </p>
        </div>
      </footer>
    </div>
  );
}

export default AdminApp;
