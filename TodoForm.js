import { Controller, useForm } from 'react-hook-form';
import { Button, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const priorities = ['low', 'medium', 'high'];

function validateDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return 'Введи дату у форматі РРРР-ММ-ДД.';
  }

  const date = new Date(`${value}T00:00:00Z`);
  return (!Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value)
    || 'Введи дійсну дату.';
}

export default function TodoForm({ onAddTask }) {
  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { title: '', date: '', priority: '' },
  });

  function addTask({ title, date, priority }) {
    onAddTask({ todo: title.trim(), date, priority, status: 'to-do' });
    reset();
    Keyboard.dismiss();
  }

  return (
    <View style={styles.form}>
      <Text accessibilityRole="header" style={styles.heading}>Нове завдання</Text>

      <Text style={styles.label}>Назва</Text>
      <Controller
        control={control}
        name="title"
        rules={{ validate: (value) => Boolean(value.trim()) || 'Введи назву.' }}
        render={({ field: { ref, onChange, onBlur, value } }) => (
          <TextInput
            ref={ref}
            accessibilityLabel="Назва"
            style={styles.input}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
          />
        )}
      />
      {errors.title && <Text accessibilityRole="alert" style={styles.error}>{errors.title.message}</Text>}

      <Text style={styles.label}>Дата</Text>
      <Controller
        control={control}
        name="date"
        rules={{ validate: validateDate }}
        render={({ field: { ref, onChange, onBlur, value } }) => (
          <TextInput
            ref={ref}
            accessibilityLabel="Дата у форматі РРРР-ММ-ДД"
            style={styles.input}
            placeholder="РРРР-ММ-ДД"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
          />
        )}
      />
      {errors.date && <Text accessibilityRole="alert" style={styles.error}>{errors.date.message}</Text>}

      <Text style={styles.label}>Пріоритет</Text>
      <Controller
        control={control}
        name="priority"
        rules={{ required: 'Обери пріоритет.' }}
        render={({ field: { onChange, value } }) => (
          <View accessibilityRole="radiogroup" accessibilityLabel="Пріоритет" style={styles.priorities}>
            {priorities.map((priority) => (
              <Pressable
                key={priority}
                accessibilityRole="radio"
                aria-checked={value === priority}
                onPress={() => onChange(priority)}
                style={[styles.priority, value === priority && styles.selectedPriority]}
              >
                <Text style={styles.label}>{priority}</Text>
              </Pressable>
            ))}
          </View>
        )}
      />
      {errors.priority && <Text accessibilityRole="alert" style={styles.error}>{errors.priority.message}</Text>}

      <Button title="Додати завдання" color="#365EA7" onPress={handleSubmit(addTask)} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E9EF',
    borderRadius: 4,
    padding: 12,
    marginBottom: 12,
    gap: 8,
  },
  heading: { color: '#17232E', fontSize: 18, fontWeight: '700' },
  label: { color: '#17232E', fontSize: 14, fontWeight: '600' },
  input: {
    minHeight: 44,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#8193A0',
    borderRadius: 4,
    color: '#17232E',
  },
  priorities: { flexDirection: 'row', gap: 8 },
  priority: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 4,
    borderColor: '#8193A0',
  },
  selectedPriority: { backgroundColor: '#DAE7FF', borderColor: '#365EA7' },
  error: { color: '#A22626', fontSize: 13 },
});
