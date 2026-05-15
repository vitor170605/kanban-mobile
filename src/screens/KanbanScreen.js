import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Modal, Pressable, Alert,
} from 'react-native';
import DraggableFlatList from 'react-native-draggable-flatlist';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import {
  getClientes, getTarefasPendentes,
  moverCliente, reordenarColuna, deleteCliente,
} from '../database/db';

export const COLUNAS = [
  { key: 'prospeccao',    label: 'Prospecção',    cor: '#6366F1' },
  { key: 'diagnostico',  label: 'Diagnóstico',   cor: '#F59E0B' },
  { key: 'proposta',     label: 'Proposta',       cor: '#3B82F6' },
  { key: 'negociacao',   label: 'Negociação',     cor: '#8B5CF6' },
  { key: 'cliente_ativo',label: 'Cliente Ativo',  cor: '#10B981' },
  { key: 'perdido',      label: 'Perdido',        cor: '#EF4444' },
];

function iniciais(nome) {
  return nome
    .split(' ')
    .slice(0, 2)
    .map(p => p[0])
    .join('')
    .toUpperCase();
}

export default function KanbanScreen({ navigation }) {
  const [clientes, setClientes] = useState([]);
  const [tarefasCount, setTarefasCount] = useState({});
  const [modalVisible, setModalVisible] = useState(false);
  const [clienteSelecionado, setClienteSelecionado] = useState(null);

  useFocusEffect(
    useCallback(() => {
      const lista = getClientes();
      setClientes(lista);
      // contar tarefas pendentes por cliente
      const pendentes = getTarefasPendentes();
      const contagem = {};
      pendentes.forEach(t => {
        contagem[t.cliente_id] = (contagem[t.cliente_id] ?? 0) + 1;
      });
      setTarefasCount(contagem);
    }, [])
  );

  function clientesDaColuna(chave) {
    return clientes
      .filter(c => c.coluna === chave)
      .sort((a, b) => a.posicao - b.posicao);
  }

  function abrirMenuMover(cliente) {
    setClienteSelecionado(cliente);
    setModalVisible(true);
  }

  function moverPara(novaColuna) {
    moverCliente(clienteSelecionado.id, novaColuna);
    setClientes(getClientes());
    setModalVisible(false);
  }

  function confirmarDelete(cliente) {
    Alert.alert(
      'Remover cliente',
      `Deseja remover ${cliente.nome}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover', style: 'destructive',
          onPress: () => {
            deleteCliente(cliente.id);
            setClientes(getClientes());
          },
        },
      ]
    );
  }

  function onDragEnd(chave, { data }) {
    const ids = data.map(c => c.id);
    reordenarColuna(ids, chave);
    setClientes(prev => {
      const outros = prev.filter(c => c.coluna !== chave);
      const reordenados = data.map((c, idx) => ({ ...c, posicao: idx }));
      return [...outros, ...reordenados];
    });
  }

  const renderCard = useCallback(({ item, drag, isActive }) => {
    const coluna = COLUNAS.find(c => c.key === item.coluna);
    const cor = coluna?.cor ?? '#6366F1';
    const tarefas = tarefasCount[item.id] ?? 0;

    return (
      <TouchableOpacity
        onLongPress={drag}
        onPress={() => navigation.navigate('ClienteDetalhe', { clienteId: item.id })}
        style={[styles.card, isActive && styles.cardAtivo, { borderLeftColor: cor }]}
        activeOpacity={0.85}
      >
        <View style={styles.cardTop}>
          {/* Avatar com iniciais */}
          <View style={[styles.avatar, { backgroundColor: cor + '33' }]}>
            <Text style={[styles.avatarText, { color: cor }]}>{iniciais(item.nome)}</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.cardNome} numberOfLines={1}>{item.nome}</Text>
            {!!item.empresa && (
              <Text style={styles.cardEmpresa} numberOfLines={1}>{item.empresa}</Text>
            )}
          </View>

          {/* Botão mover */}
          <TouchableOpacity onPress={() => abrirMenuMover(item)} hitSlop={10}>
            <Ionicons name="git-branch-outline" size={16} color="#475569" />
          </TouchableOpacity>
        </View>

        <View style={styles.cardBottom}>
          {!!item.setor && (
            <View style={styles.tag}>
              <Text style={styles.tagText}>{item.setor}</Text>
            </View>
          )}

          <View style={styles.cardActions}>
            {/* Badge de tarefas */}
            {tarefas > 0 && (
              <View style={styles.tarefaBadge}>
                <Ionicons name="checkbox-outline" size={11} color="#F59E0B" />
                <Text style={styles.tarefaBadgeText}>{tarefas}</Text>
              </View>
            )}
            {/* Deletar */}
            <TouchableOpacity onPress={() => confirmarDelete(item)} hitSlop={8}>
              <Ionicons name="trash-outline" size={13} color="#334155" />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [clientes, tarefasCount]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSub}>DMV Enterprise</Text>
          <Text style={styles.headerTitle}>Board</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('ClienteForm', {})}
        >
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Resumo rápido */}
      <View style={styles.resumo}>
        <Text style={styles.resumoText}>
          {clientes.length} cliente{clientes.length !== 1 ? 's' : ''}
        </Text>
        <Text style={styles.resumoDot}>·</Text>
        <Text style={styles.resumoText}>
          {Object.values(tarefasCount).reduce((a, b) => a + b, 0)} tarefa{Object.values(tarefasCount).reduce((a, b) => a + b, 0) !== 1 ? 's' : ''} pendente{Object.values(tarefasCount).reduce((a, b) => a + b, 0) !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Board */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.board}>
        {COLUNAS.map(col => {
          const cards = clientesDaColuna(col.key);
          return (
            <View key={col.key} style={styles.coluna}>
              {/* Cabeçalho da coluna */}
              <View style={styles.colunaHeader}>
                <View style={[styles.colunaIndicador, { backgroundColor: col.cor }]} />
                <Text style={styles.colunaLabel}>{col.label}</Text>
                <View style={[styles.badge, { backgroundColor: col.cor + '33' }]}>
                  <Text style={[styles.badgeText, { color: col.cor }]}>{cards.length}</Text>
                </View>
              </View>

              <DraggableFlatList
                data={cards}
                keyExtractor={item => String(item.id)}
                renderItem={renderCard}
                onDragEnd={({ data }) => onDragEnd(col.key, { data })}
                containerStyle={{ flex: 1 }}
                ListEmptyComponent={
                  <View style={styles.vazio}>
                    <Text style={styles.vazioText}>Vazio</Text>
                  </View>
                }
              />

              {/* Botão add rápido */}
              <TouchableOpacity
                style={styles.addCardBtn}
                onPress={() => navigation.navigate('ClienteForm', { colunaInicial: col.key })}
              >
                <Ionicons name="add" size={14} color="#475569" />
                <Text style={styles.addCardText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>

      {/* Modal mover */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)} />
        <View style={styles.bottomSheet}>
          <Text style={styles.sheetTitulo}>
            Mover {clienteSelecionado?.nome} para...
          </Text>
          {COLUNAS.filter(c => c.key !== clienteSelecionado?.coluna).map(col => (
            <TouchableOpacity
              key={col.key}
              style={styles.sheetOpcao}
              onPress={() => moverPara(col.key)}
            >
              <View style={[styles.sheetDot, { backgroundColor: col.cor }]} />
              <Text style={styles.sheetLabel}>{col.label}</Text>
              <Ionicons name="chevron-forward" size={16} color="#334155" />
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.sheetCancelar}
            onPress={() => setModalVisible(false)}>
            <Text style={styles.sheetCancelarText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#0F172A' },

  header:         { flexDirection: 'row', alignItems: 'flex-end',
                    justifyContent: 'space-between', paddingHorizontal: 20,
                    paddingTop: 56, paddingBottom: 4 },
  headerSub:      { fontSize: 11, color: '#475569', fontWeight: '500',
                    textTransform: 'uppercase', letterSpacing: 1 },
  headerTitle:    { fontSize: 26, fontWeight: '800', color: '#F1F5F9' },
  addBtn:         { backgroundColor: '#6366F1', borderRadius: 12,
                    padding: 8, marginBottom: 2 },

  resumo:         { flexDirection: 'row', alignItems: 'center', gap: 6,
                    paddingHorizontal: 20, paddingTop: 4, paddingBottom: 14 },
  resumoText:     { fontSize: 12, color: '#475569' },
  resumoDot:      { fontSize: 12, color: '#334155' },

  board:          { paddingHorizontal: 16, paddingBottom: 24, gap: 12, alignItems: 'flex-start' },

  coluna:         { width: 240, backgroundColor: '#1E293B', borderRadius: 14,
                    paddingBottom: 4, maxHeight: 600 },
  colunaHeader:   { flexDirection: 'row', alignItems: 'center', gap: 8,
                    paddingHorizontal: 12, paddingVertical: 12 },
  colunaIndicador:{ width: 3, height: 16, borderRadius: 2 },
  colunaLabel:    { fontSize: 13, fontWeight: '600', color: '#CBD5E1', flex: 1 },
  badge:          { borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  badgeText:      { fontSize: 11, fontWeight: '700' },

  card:           { backgroundColor: '#0F172A', borderRadius: 10, marginHorizontal: 8,
                    marginVertical: 4, padding: 12, borderLeftWidth: 3, gap: 8 },
  cardAtivo:      { opacity: 0.8, transform: [{ scale: 1.02 }] },
  cardTop:        { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar:         { width: 36, height: 36, borderRadius: 10,
                    alignItems: 'center', justifyContent: 'center' },
  avatarText:     { fontSize: 13, fontWeight: '700' },
  cardNome:       { fontSize: 14, fontWeight: '600', color: '#F1F5F9' },
  cardEmpresa:    { fontSize: 11, color: '#64748B', marginTop: 1 },

  cardBottom:     { flexDirection: 'row', alignItems: 'center',
                    justifyContent: 'space-between' },
  tag:            { backgroundColor: '#1E293B', borderRadius: 4,
                    paddingHorizontal: 6, paddingVertical: 2,
                    borderWidth: 1, borderColor: '#334155' },
  tagText:        { fontSize: 10, color: '#64748B' },
  cardActions:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tarefaBadge:    { flexDirection: 'row', alignItems: 'center', gap: 3,
                    backgroundColor: '#F59E0B22', borderRadius: 6,
                    paddingHorizontal: 6, paddingVertical: 2 },
  tarefaBadgeText:{ fontSize: 11, color: '#F59E0B', fontWeight: '600' },

  addCardBtn:     { flexDirection: 'row', alignItems: 'center', gap: 4,
                    paddingHorizontal: 12, paddingVertical: 10,
                    borderTopWidth: 1, borderTopColor: '#0F172A' },
  addCardText:    { fontSize: 12, color: '#475569' },

  vazio:          { alignItems: 'center', paddingVertical: 24 },
  vazioText:      { color: '#1E293B', fontSize: 12 },

  overlay:        { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  bottomSheet:    { backgroundColor: '#1E293B', borderTopLeftRadius: 24,
                    borderTopRightRadius: 24, padding: 24, gap: 2 },
  sheetTitulo:    { fontSize: 15, fontWeight: '700', color: '#94A3B8', marginBottom: 8 },
  sheetOpcao:     { flexDirection: 'row', alignItems: 'center', gap: 12,
                    paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#0F172A' },
  sheetDot:       { width: 10, height: 10, borderRadius: 5 },
  sheetLabel:     { fontSize: 15, color: '#E2E8F0', flex: 1 },
  sheetCancelar:  { marginTop: 8, alignItems: 'center', paddingVertical: 12 },
  sheetCancelarText: { color: '#475569', fontSize: 14 },
});
