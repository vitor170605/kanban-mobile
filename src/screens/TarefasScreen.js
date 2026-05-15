import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getTarefasPendentes, toggleTarefa } from '../database/db';
import { COLUNAS } from './KanbanScreen';

export default function TarefasScreen({ navigation }) {
  const [tarefas, setTarefas] = useState([]);

  useFocusEffect(
    useCallback(() => {
      setTarefas(getTarefasPendentes());
    }, [])
  );

  function marcar(id, concluida) {
    toggleTarefa(id, !concluida);
    setTarefas(getTarefasPendentes());
  }

  const renderItem = ({ item }) => {
    const coluna = COLUNAS.find(c => c.key === item.cliente_coluna);
    return (
      <View style={styles.item}>
        <TouchableOpacity onPress={() => marcar(item.id, item.concluida)} style={styles.check}>
          <Ionicons name="square-outline" size={22} color="#64748B" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>{item.titulo}</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Kanban', {
              screen: 'ClienteDetalhe',
              params: { clienteId: item.cliente_id },
            })}
          >
            <Text style={styles.cliente}>
              {item.cliente_nome}
              {item.cliente_empresa ? ` · ${item.cliente_empresa}` : ''}
            </Text>
          </TouchableOpacity>
        </View>
        {coluna && (
          <View style={[styles.tag, { backgroundColor: coluna.cor + '22' }]}>
            <Text style={[styles.tagText, { color: coluna.cor }]}>{coluna.label}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tarefas Pendentes</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{tarefas.length}</Text>
        </View>
      </View>

      <FlatList
        data={tarefas}
        keyExtractor={item => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: 40 }}
        ListEmptyComponent={
          <View style={styles.vazio}>
            <Ionicons name="checkmark-done-circle-outline" size={56} color="#1E293B" />
            <Text style={styles.vazioText}>Nenhuma tarefa pendente</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#0F172A' },
  header:       { flexDirection: 'row', alignItems: 'center', gap: 10,
                  paddingTop: 56, paddingHorizontal: 16, paddingBottom: 16 },
  headerTitle:  { fontSize: 22, fontWeight: '700', color: '#F1F5F9' },
  badge:        { backgroundColor: '#EF444422', borderRadius: 12,
                  paddingHorizontal: 8, paddingVertical: 2 },
  badgeText:    { fontSize: 13, fontWeight: '700', color: '#EF4444' },
  item:         { flexDirection: 'row', alignItems: 'center', gap: 10,
                  backgroundColor: '#1E293B', borderRadius: 10, padding: 12 },
  check:        { padding: 2 },
  titulo:       { fontSize: 14, color: '#E2E8F0', marginBottom: 3 },
  cliente:      { fontSize: 12, color: '#6366F1' },
  tag:          { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  tagText:      { fontSize: 10, fontWeight: '600' },
  vazio:        { alignItems: 'center', marginTop: 80, gap: 12 },
  vazioText:    { fontSize: 14, color: '#334155' },
});
