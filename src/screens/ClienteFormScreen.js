import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TextInput, TouchableOpacity, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getClienteById, insertCliente, updateCliente } from '../database/db';
import { COLUNAS } from './KanbanScreen';

const SETORES = [
  'Clínica / Consultório', 'E-commerce', 'Escritório / Consultoria',
  'Imobiliária', 'Prestador de Serviço', 'Educação / Cursos', 'Outro',
];

export default function ClienteFormScreen({ route, navigation }) {
  const clienteId = route.params?.clienteId ?? null;
  const isEdicao = !!clienteId;

  const [nome, setNome] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [setor, setSetor] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [coluna, setColuna] = useState('prospeccao');
  const [obs, setObs] = useState('');

  useEffect(() => {
    if (isEdicao) {
      const c = getClienteById(clienteId);
      if (c) {
        setNome(c.nome);
        setEmpresa(c.empresa ?? '');
        setSetor(c.setor ?? '');
        setTelefone(c.telefone ?? '');
        setEmail(c.email ?? '');
        setColuna(c.coluna);
        setObs(c.obs ?? '');
      }
    }
  }, [clienteId]);

  function salvar() {
    if (!nome.trim()) {
      Alert.alert('Campo obrigatório', 'Informe o nome do cliente.');
      return;
    }
    const data = { nome: nome.trim(), empresa, setor, telefone, email, coluna, obs };
    if (isEdicao) {
      updateCliente(clienteId, data);
    } else {
      insertCliente(data);
    }
    navigation.goBack();
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 60 }}
      keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#94A3B8" />
        </TouchableOpacity>
        <Text style={styles.titulo}>{isEdicao ? 'Editar Cliente' : 'Novo Cliente'}</Text>
        <TouchableOpacity style={styles.salvarBtn} onPress={salvar}>
          <Text style={styles.salvarText}>Salvar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <Campo label="Nome *" value={nome} onChangeText={setNome}
          placeholder="Nome do contato" />
        <Campo label="Empresa" value={empresa} onChangeText={setEmpresa}
          placeholder="Nome da empresa" />
        <Campo label="Telefone / WhatsApp" value={telefone} onChangeText={setTelefone}
          placeholder="(21) 99999-9999" keyboardType="phone-pad" />
        <Campo label="E-mail" value={email} onChangeText={setEmail}
          placeholder="contato@empresa.com" keyboardType="email-address" />

        {/* Setor */}
        <Text style={styles.label}>Setor</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
          {SETORES.map(s => (
            <TouchableOpacity
              key={s}
              style={[styles.chip, setor === s && styles.chipAtivo]}
              onPress={() => setSetor(setor === s ? '' : s)}
            >
              <Text style={[styles.chipText, setor === s && styles.chipTextAtivo]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Coluna inicial (só no cadastro) */}
        {!isEdicao && (
          <>
            <Text style={styles.label}>Etapa inicial</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {COLUNAS.map(c => (
                <TouchableOpacity
                  key={c.key}
                  style={[styles.chip, coluna === c.key && { borderColor: c.cor, backgroundColor: c.cor + '22' }]}
                  onPress={() => setColuna(c.key)}
                >
                  <Text style={[styles.chipText, coluna === c.key && { color: c.cor }]}>
                    {c.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        <Campo label="Observações" value={obs} onChangeText={setObs}
          placeholder="Anotações sobre o cliente..." multiline numberOfLines={4} />
      </View>
    </ScrollView>
  );
}

function Campo({ label, ...props }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, props.multiline && styles.inputMultiline]}
        placeholderTextColor="#475569"
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#0F172A' },
  header:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                    paddingTop: 56, paddingHorizontal: 16, paddingBottom: 20 },
  backBtn:        { padding: 4 },
  titulo:         { fontSize: 18, fontWeight: '700', color: '#F1F5F9' },
  salvarBtn:      { backgroundColor: '#6366F1', borderRadius: 8,
                    paddingHorizontal: 16, paddingVertical: 7 },
  salvarText:     { color: '#fff', fontWeight: '600', fontSize: 14 },
  form:           { paddingHorizontal: 16 },
  label:          { fontSize: 12, fontWeight: '600', color: '#64748B',
                    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  input:          { backgroundColor: '#1E293B', borderRadius: 8, paddingHorizontal: 14,
                    paddingVertical: 12, color: '#F1F5F9', fontSize: 14 },
  inputMultiline: { height: 100, textAlignVertical: 'top' },
  chip:           { borderWidth: 1, borderColor: '#334155', borderRadius: 20,
                    paddingHorizontal: 12, paddingVertical: 6, marginRight: 8 },
  chipAtivo:      { borderColor: '#6366F1', backgroundColor: '#6366F122' },
  chipText:       { fontSize: 12, color: '#64748B' },
  chipTextAtivo:  { color: '#6366F1', fontWeight: '600' },
});
