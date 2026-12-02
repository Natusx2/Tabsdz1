import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import TodoForm from './TodoForm';

const Tab = createBottomTabNavigator();
const tabIcons = { All: '≡', Active: '○', Done: '✓' };

function getTodoStatus(item) {
  return item.status ?? (item.completed ? 'done' : 'to-do');
}

function TodoRow({ item }) {
  const status = getTodoStatus(item);
  const isDone = status === 'done';
  const statusLabel = isDone ? 'Виконано' : 'Не виконано';
  const details = item.date ? `${item.date} · ${item.priority} · ${status}` : '';
  const label = details ? `${item.todo}. ${details}` : `${item.todo}. ${statusLabel}`;

  return (
    <View accessible accessibilityLabel={label} style={styles.row}>
      <View style={[styles.status, isDone && styles.completedStatus]}>
        {isDone && <Text style={styles.checkmark}>✓</Text>}
      </View>
      <View style={styles.rowContent}>
        <Text style={[styles.todo, isDone && styles.completedTodo]}>{item.todo}</Text>
        {details !== '' && <Text style={styles.details}>{details}</Text>}
      </View>
    </View>
  );
}

export default function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [localTodos, setLocalTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTodos() {
      try {
        const response = await fetch('https://dummyjson.com/todos?limit=0', {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        setTodos(data.todos);
      } catch {
        if (!controller.signal.aborted) {
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadTodos();
    return () => controller.abort();
  }, []);

  const today = new Date().toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  function addTask(task) {
    setLocalTodos((previous) => [{ ...task, id: `local-${previous.length + 1}` }, ...previous]);
  }

  const tasks = [...localTodos, ...todos];

  function renderList(status) {
    const visibleTasks = status ? tasks.filter((task) => getTodoStatus(task) === status) : tasks;
    let message = '';
    if (loading) {
      message = 'Завантаження завдань…';
    } else if (error) {
      message = 'Не вдалося завантажити завдання.';
    } else if (visibleTasks.length === 0) {
      message = 'Список завдань порожній.';
    }

    return (
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={visibleTasks}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <TodoRow item={item} />}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={!status ? <TodoForm onAddTask={addTask} /> : null}
        ListFooterComponent={message ? (
          <View style={styles.notice}>
            {loading && <ActivityIndicator color="#426FC1" />}
            <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>
          </View>
        ) : null}
      />
    );
  }

  return (
    <SafeAreaProvider>
      <View style={styles.background}>
        <StatusBar style="dark" />
        <View pointerEvents="none" style={styles.blueBackground} />
        <SafeAreaView style={styles.screen}>
          <View style={styles.panel}>
            <View style={styles.header}>
              <Text accessibilityRole="header" style={styles.title}>ODOT List</Text>
              <Text style={styles.date}>{today}</Text>
            </View>
            <NavigationContainer documentTitle={{ formatter: () => 'ODOT List' }}>
              <Tab.Navigator
                safeAreaInsets={{ bottom: 0, left: 0, right: 0 }}
                screenOptions={({ route }) => ({
                  headerShown: false,
                  sceneStyle: styles.tabScene,
                  tabBarActiveTintColor: '#224E99',
                  tabBarInactiveTintColor: '#52616D',
                  tabBarActiveBackgroundColor: '#EAF1FF',
                  tabBarLabelPosition: 'below-icon',
                  tabBarLabelStyle: styles.tabLabel,
                  tabBarIcon: ({ color }) => (
                    <Text style={[styles.tabIcon, { color }]}>{tabIcons[route.name]}</Text>
                  ),
                })}
              >
                <Tab.Screen name="All" options={{ title: 'Усі' }}>
                  {() => renderList()}
                </Tab.Screen>
                <Tab.Screen name="Active" options={{ title: 'До виконання' }}>
                  {() => renderList('to-do')}
                </Tab.Screen>
                <Tab.Screen name="Done" options={{ title: 'Виконані' }}>
                  {() => renderList('done')}
                </Tab.Screen>
              </Tab.Navigator>
            </NavigationContainer>
          </View>
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#F5D16E',
  },
  blueBackground: {
    position: 'absolute',
    top: '47%',
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#527DCD',
  },
  screen: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
  },
  panel: {
    flex: 1,
    width: '100%',
    maxWidth: 440,
    overflow: 'hidden',
    borderRadius: 8,
    backgroundColor: '#F3F8FA',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 18,
    backgroundColor: '#FFFFFF',
  },
  title: {
    color: '#17232E',
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
  date: {
    marginTop: 22,
    color: '#17232E',
    fontSize: 16,
    fontWeight: '600',
  },
  tabScene: { backgroundColor: '#F3F8FA' },
  tabLabel: { fontSize: 12, fontWeight: '600' },
  tabIcon: { fontSize: 19, lineHeight: 22, fontWeight: '700' },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    marginBottom: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E9EF',
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  status: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#8193A0',
  },
  completedStatus: {
    borderColor: '#2B826D',
    backgroundColor: '#2B826D',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  rowContent: {
    flex: 1,
  },
  todo: {
    color: '#17232E',
    fontSize: 15,
    lineHeight: 21,
  },
  completedTodo: {
    color: '#52616D',
    textDecorationLine: 'line-through',
  },
  details: {
    marginTop: 3,
    color: '#52616D',
    fontSize: 13,
  },
  notice: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 20,
  },
  message: {
    color: '#52616D',
    fontSize: 15,
    textAlign: 'center',
  },
});
