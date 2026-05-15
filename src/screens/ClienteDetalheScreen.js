import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, Linking, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import {
  getClienteById, getTarefasByCliente,
  insertTarefa, toggleTarefa, deleteTarefa,
} from '../database/db';
import { COLUNAS } from './KanbanScreen';

export default function ClienteDetalheScreen({ route, navigation }) {
  const { clienteId } = route.params;
  const [cliente, setCliente] = useState(null);
  const [tarefas, setTarefas] = useState([]);
  const [novaTarefa, setNovaTarefa] = useState('');

  useFocusEffect(
    useCallback(() => {
      const c = getClienteById(clienteId);
      setCliente(c);
      setTarefas(getTarefasByCliente(clienteId));
    }, [clienteId])
  );

  function addTarefa() {
    if (!novaTarefa.trim()) return;
    insertTarefa(clienteId, novaTarefa.trim(), null);
    setTarefas(getTarefasByCliente(clienteId));
    setNovaTarefa('');
  }

  function marcarTarefa(id, concluida) {
    toggleTarefa(id, !concluida);
    setTarefas(getTarefasByCliente(clienteId));
  }

  function removerTarefa(id) {
    deleteTarefa(id);
    setTarefas(getTarefasByCliente(clienteId));
  }

  function abrirWhatsApp() {
    if (!cliente?.telefone) return;
    const numero = cliente.telefone.replace(/\D/g, '');
    Linking.openURL(`https://wa.me/55${numero}`);
  }

  if (!cliente) return null;

  const coluna = COLUNAS.find(c => c.key === cliente.coluna);
  const pendentes = tarefas.filter(t => !t.concluida).length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: coluna?.cor ?? '#6366F1' }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#94A3B8" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.nome}>{cliente.nome}</Text>
          {!!cliente.empresa && <Text style={styles.empresa}>{cliente.empresa}</Text>}
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('ClienteForm', { clienteId })}
          style={styles.editBtn}
        >
          <Ionicons name="pencil-outline" size={20} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      {/* Status */}
      <View style={styles.section}>
        <View style={[styles.statusBadge, { backgroundColor: coluna?.cor + '22' }]}>
          <View style={[styles.statusDot, { backgroundColor: coluna?.cor }]} />
          <Text style={[styles.statusLabel, { color: coluna?.cor }]}>{coluna?.label}</Text>
        </View>
      </View>

      {/* Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informações</Text>
        {!!cliente.setor && <InfoRow icon="business-outline" text={cliente.setor} />}
        {!!cliente.email && <InfoRow icon="mail-outline" text={cliente.email} />}
        {!!cliente.telefone && (
          <TouchableOpacity onPress={abrirWhatsApp}>
            <InfoRow icon="logo-whatsapp" text={cliente.telefone} color="#10B981" />
          </TouchableOpacity>
        )}
        {!!cliente.obs && (
          <View style={styles.obs}>
            <Text style={styles.obsLabel}>Observações</Text>
            <Text style={styles.obsText}>{cliente.obs}</Text>
          </View>
        )}
      </View>

      {/* Tarefas */}
      <View style={styles.section}>
        <View style={styles.tarefaHeader}>
          <Text style={styles.sectionTitle}>Tarefas</Text>
          {pendentes > 0 && (
            <View style={styles.pendenteBadge}>
              <Text style={styles.pendenteText}>{pendentes} pendente{pendentes > 1 ? 's' : ''}</Text>
            </View>
          )}
        </View>

        {tarefas.map(t => (
          <View key={t.id} style={styles.tarefaItem}>
            <TouchableOpacity onPress={() => marcarTarefa(t.id, t.concluida)}>
              <Ionicons
                name={t.concluida ? 'checkbox' : 'square-outline'}
                size={22}
                color={t.concluida ? '#10B981' : '#64748B'}
              />
            </TouchableOpacity>
            <Text style={[styles.tarefaTitulo, t.concluida && styles.tarefaConcluida]}>
              {t.titulo}
            </Text>
            <TouchableOpacity onPress={() => removerTarefa(t.id)} hitSlop={8}>
              <Ionicons name="close-circle-outline" size={18} color="#475569" />
            </TouchableOpacity>
          </View>
        ))}

        <View style={styles.addTarefa}>
          <TextInput
            style={styles.input}
            placeholder="Nova tarefa..."
            placeholderTextColor="#475569"
            value={novaTarefa}
            onChangeText={setNovaTarefa}
            onSubmitEditing={addTarefa}
            returnKeyType="done"
          />
          <TouchableOpacity style={styles.addTarefaBtn} onPress={addTarefa}>
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

function InfoRow({ icon, text, color }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={16} color={color ?? '#64748B'} />
      <Text style={[styles.infoText, color && { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#0F172A' },
  header:         { flexDirection: 'row', alignItems: 'center', gap: 12,
                    paddingTop: 56, paddingHorizontal: 16, paddingBottom: 16,
                    borderBottomWidth: 2 },
  backBtn:        { padding: 4 },
  editBtn:        { padding: 4 },
  nome:           { fontSize: 20, fontWeight: '700', color: '#F1F5F9' },
  empresa:        { fontSize: 13, color: '#94A3B8', marginTop: 2 },
  section:        { paddingHorizontal: 16, paddingTop: 20 },
  sectionTitle:   { fontSize: 13, fontWeight: '600', color: '#64748B',
                    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },
  statusBadge:    { flexDirection: 'row', alignItems: 'center', gap: 8,
                    alignSelf: 'flex-start', borderRadius: 20,
                    paddingHorizontal: 12, paddingVertical: 6 },
  statusDot:      { width: 8, height: 8, borderRadius: 4 },
  statusLabel:    { fontSize: 13, fontWeight: '600' },
  infoRow:        { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  infoText:       { fontSize: 14, color: '#CBD5E1', flex: 1 },
  obs:            { marginTop: 8, backgroundColor: '#1E293B', borderRadius: 8, padding: 12 },
  obsLabel:       { fontSize: 11, color: '#64748B', marginBottom: 4 },
  obsText:        { fontSize: 13, color: '#94A3B8', lineHeight: 20 },
  tarefaHeader:   { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  pendenteBadge:  { backgroundColor: '#F59E0B22', borderRadius: 10,
                    paddingHorizontal: 8, paddingVertical: 2 },
  pendenteText:   { fontSize: 11, color: '#F59E0B', fontWeight: '600' },
  tarefaItem:     { flexDirection: 'row', alignItems: 'center', gap: 10,
                    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#1E293B' },
  tarefaTitulo:   { flex: 1, fontSize: 14, color: '#E2E8F0' },
  tarefaConcluida:{ textDecorationLine: 'line-through', color: '#475569' },
  addTarefa:      { flexDirection: 'row', gap: 8, marginTop: 12 },
  input:          { flex: 1, backgroundColor: '#1E293B', borderRadius: 8,
                    paddingHorizontal: 12, paddingVertical: 10,
                    color: '#F1F5F9', fontSize: 14 },
  addTarefaBtn:   { backgroundColor: '#6366F1', borderRadius: 8,
                    width: 44, alignItems: 'center', justifyContent: 'center' },
});
