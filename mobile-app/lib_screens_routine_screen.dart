import 'package:flutter/material.dart';
import 'package:lucide_flutter/lucide_flutter.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'home_screen.dart';

/// Exercise Model
class Exercise {
  final String exerciseId;
  final String title;
  final int sets;
  final int reps;

  Exercise({
    required this.exerciseId,
    required this.title,
    required this.sets,
    required this.reps,
  });

  factory Exercise.fromJson(Map<String, dynamic> json) {
    return Exercise(
      exerciseId: json['exerciseId'] ?? '',
      title: json['title'] ?? 'Exercício',
      sets: json['sets'] ?? 3,
      reps: json['reps'] ?? 10,
    );
  }
}

/// Routine Screen - Exercise Player
class RoutineScreen extends StatefulWidget {
  final Routine routine;

  const RoutineScreen({
    required this.routine,
    Key? key,
  }) : super(key: key);

  @override
  State<RoutineScreen> createState() => _RoutineScreenState();
}

class _RoutineScreenState extends State<RoutineScreen> {
  final _supabase = Supabase.instance.client;
  late List<Exercise> _exercises;
  int _currentExerciseIndex = 0;
  bool _isSubmittingPain = false;

  @override
  void initState() {
    super.initState();
    _parseExercises();
  }

  void _parseExercises() {
    _exercises = (widget.routine.exercises as List)
        .map((ex) => Exercise.fromJson(ex as Map<String, dynamic>))
        .toList();
  }

  Future<void> _savePainLog(int painLevel) async {
    setState(() => _isSubmittingPain = true);

    try {
      final user = _supabase.auth.currentUser;
      if (user == null) return;

      await _supabase.from('pain_logs').insert({
        'patient_id': user.id,
        'routine_id': widget.routine.id,
        'pain_level': painLevel,
        'notes': 'Feedback após conclusão da rotina',
      });

      _showSuccessSnackBar('Feedback registrado com sucesso!');
      Navigator.pop(context);
      Navigator.pop(context); // Go back to home
    } catch (e) {
      _showErrorSnackBar('Erro ao salvar feedback: $e');
    } finally {
      setState(() => _isSubmittingPain = false);
    }
  }

  void _showPainDialog() {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => _PainFeedbackDialog(
        onSubmit: _savePainLog,
        isSubmitting: _isSubmittingPain,
      ),
    );
  }

  void _showErrorSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.red[700],
      ),
    );
  }

  void _showSuccessSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: const Color(0xFF0D9488),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final exercise = _exercises[_currentExerciseIndex];
    final isLastExercise = _currentExerciseIndex == _exercises.length - 1;

    return Scaffold(
      appBar: AppBar(
        title: Text(widget.routine.title),
        centerTitle: false,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Progress Indicator
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF1E293B),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFF334155)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Progresso',
                        style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                              fontWeight: FontWeight.bold,
                            ),
                      ),
                      Text(
                        '${_currentExerciseIndex + 1}/${_exercises.length}',
                        style: Theme.of(context).textTheme.bodyMedium,
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(8),
                    child: LinearProgressIndicator(
                      value: (_currentExerciseIndex + 1) / _exercises.length,
                      minHeight: 8,
                      backgroundColor: const Color(0xFF334155),
                      valueColor: const AlwaysStoppedAnimation<Color>(
                        Color(0xFF0D9488),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 32),

            // Exercise Card
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: const Color(0xFF1E293B),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFF334155)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Exercise Title
                  Text(
                    exercise.title,
                    style: Theme.of(context).textTheme.displayMedium,
                  ),
                  const SizedBox(height: 24),

                  // Exercise Details
                  Row(
                    children: [
                      Expanded(
                        child: _ExerciseDetailBox(
                          icon: Icons.repeat,
                          label: 'Séries',
                          value: '${exercise.sets}',
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: _ExerciseDetailBox(
                          icon: Icons.fitness_center,
                          label: 'Repetições',
                          value: '${exercise.reps}',
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),

                  // Video Link (if available)
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFF0D9488).withOpacity(0.1),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: const Color(0xFF0D9488),
                      ),
                    ),
                    child: Row(
                      children: [
                        const Icon(
                          Icons.play_circle_outline,
                          color: Color(0xFF0D9488),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Text(
                            'Ver vídeo de demonstração',
                            style:
                                Theme.of(context).textTheme.bodyMedium?.copyWith(
                                      color: const Color(0xFF0D9488),
                                      fontWeight: FontWeight.bold,
                                    ),
                          ),
                        ),
                        const Icon(
                          Icons.arrow_forward_ios,
                          size: 16,
                          color: Color(0xFF0D9488),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),

                  // Instructions
                  Text(
                    'Instruções:',
                    style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    '1. Realize ${exercise.sets} séries de ${exercise.reps} repetições\n'
                    '2. Mantenha a forma correta durante todo o exercício\n'
                    '3. Descanse entre as séries conforme necessário\n'
                    '4. Pare se sentir dor aguda',
                    style: Theme.of(context).textTheme.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 32),

            // Navigation Buttons
            Row(
              children: [
                // Previous Button
                if (_currentExerciseIndex > 0)
                  Expanded(
                    child: OutlinedButton.icon(
                      icon: const Icon(Icons.arrow_back),
                      label: const Text('Anterior'),
                      onPressed: () {
                        setState(() => _currentExerciseIndex--);
                      },
                    ),
                  ),
                if (_currentExerciseIndex > 0) const SizedBox(width: 12),

                // Next/Complete Button
                Expanded(
                  child: ElevatedButton.icon(
                    icon: Icon(
                      isLastExercise ? Icons.check : Icons.arrow_forward,
                    ),
                    label: Text(
                      isLastExercise ? 'Concluir Treino' : 'Próximo',
                    ),
                    onPressed: () {
                      if (isLastExercise) {
                        _showPainDialog();
                      } else {
                        setState(() => _currentExerciseIndex++);
                      }
                    },
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

/// Exercise Detail Box Widget
class _ExerciseDetailBox extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;

  const _ExerciseDetailBox({
    required this.icon,
    required this.label,
    required this.value,
    Key? key,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFF0D9488).withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: const Color(0xFF0D9488)),
      ),
      child: Column(
        children: [
          Icon(
            icon,
            color: const Color(0xFF0D9488),
            size: 24,
          ),
          const SizedBox(height: 8),
          Text(
            value,
            style: Theme.of(context).textTheme.displayMedium?.copyWith(
                  fontSize: 20,
                ),
          ),
          const SizedBox(height: 4),
          Text(
            label,
            style: Theme.of(context).textTheme.bodyMedium,
          ),
        ],
      ),
    );
  }
}

/// Pain Feedback Dialog
class _PainFeedbackDialog extends StatefulWidget {
  final Function(int) onSubmit;
  final bool isSubmitting;

  const _PainFeedbackDialog({
    required this.onSubmit,
    required this.isSubmitting,
    Key? key,
  }) : super(key: key);

  @override
  State<_PainFeedbackDialog> createState() => _PainFeedbackDialogState();
}

class _PainFeedbackDialogState extends State<_PainFeedbackDialog> {
  int _painLevel = 5;

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Como você se sente?'),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const SizedBox(height: 16),
          Text(
            'Qual seu nível de dor?',
            style: Theme.of(context).textTheme.bodyLarge,
          ),
          const SizedBox(height: 24),

          // Pain Level Display
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFF1E293B),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Column(
              children: [
                Text(
                  '$_painLevel',
                  style: Theme.of(context).textTheme.displayLarge?.copyWith(
                        fontSize: 48,
                        color: _getPainColor(_painLevel),
                      ),
                ),
                const SizedBox(height: 8),
                Text(
                  _getPainLabel(_painLevel),
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),

          // Slider
          Slider(
            value: _painLevel.toDouble(),
            min: 0,
            max: 10,
            divisions: 10,
            label: '$_painLevel',
            activeColor: const Color(0xFF0D9488),
            onChanged: (value) {
              setState(() => _painLevel = value.toInt());
            },
          ),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Sem dor',
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                      fontSize: 12,
                    ),
              ),
              Text(
                'Dor máxima',
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                      fontSize: 12,
                    ),
              ),
            ],
          ),
        ],
      ),
      actions: [
        TextButton(
          onPressed: widget.isSubmitting ? null : () => Navigator.pop(context),
          child: const Text('Cancelar'),
        ),
        ElevatedButton(
          onPressed: widget.isSubmitting
              ? null
              : () => widget.onSubmit(_painLevel),
          child: widget.isSubmitting
              ? const SizedBox(
                  width: 20,
                  height: 20,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    valueColor:
                        AlwaysStoppedAnimation<Color>(Colors.white),
                  ),
                )
              : const Text('Enviar'),
        ),
      ],
    );
  }

  Color _getPainColor(int level) {
    if (level <= 3) return const Color(0xFF10B981); // Green
    if (level <= 6) return const Color(0xFFF59E0B); // Amber
    return const Color(0xFFEF4444); // Red
  }

  String _getPainLabel(int level) {
    if (level == 0) return 'Sem dor';
    if (level <= 3) return 'Dor leve';
    if (level <= 6) return 'Dor moderada';
    if (level <= 9) return 'Dor intensa';
    return 'Dor máxima';
  }
}
