package com.brainrot.app

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

val ALL_TRACKED_APPS = listOf(
    "Instagram",
    "YouTube",
    "X (Twitter)",
    "Reddit",
    "Facebook"
)

val DEFAULT_BLOCKED_APPS = setOf("Instagram", "YouTube")

enum class LogType {
    RESIST, BREAK, FOCUS
}

data class DailyLogEntry(
    val id: String = UUID.randomUUID().toString(),
    val type: LogType,
    val label: String,
    val delta: Int,
    val timestampMillis: Long = System.currentTimeMillis()
)

data class BrainrotUiState(
    val brainHealth: Int = 85,
    val savedCount: Int = 0,
    val focusStreakDays: Int = 1,
    val blockedApps: Set<String> = DEFAULT_BLOCKED_APPS,
    val dailyLogs: List<DailyLogEntry> = emptyList()
)

class BrainrotPrefs(context: Context) {
    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun load(): BrainrotUiState {
        val health = prefs.getInt(KEY_BRAIN_HEALTH, 85).coerceIn(0, 100)
        val saved = prefs.getInt(KEY_SAVED_COUNT, 0).coerceAtLeast(0)
        val streak = prefs.getInt(KEY_STREAK_DAYS, 1).coerceAtLeast(0)
        val blockedRaw = prefs.getStringSet(KEY_BLOCKED_APPS, null)
        val blocked = blockedRaw?.filter { it in ALL_TRACKED_APPS }?.toSet() ?: DEFAULT_BLOCKED_APPS
        val logs = decodeLogs(prefs.getString(KEY_DAILY_LOGS, "[]") ?: "[]")

        return BrainrotUiState(
            brainHealth = health,
            savedCount = saved,
            focusStreakDays = streak,
            blockedApps = blocked,
            dailyLogs = logs
        )
    }

    fun save(state: BrainrotUiState) {
        prefs.edit()
            .putInt(KEY_BRAIN_HEALTH, state.brainHealth.coerceIn(0, 100))
            .putInt(KEY_SAVED_COUNT, state.savedCount.coerceAtLeast(0))
            .putInt(KEY_STREAK_DAYS, state.focusStreakDays.coerceAtLeast(0))
            .putStringSet(KEY_BLOCKED_APPS, HashSet(state.blockedApps))
            .putString(KEY_DAILY_LOGS, encodeLogs(state.dailyLogs))
            .apply()
    }

    private fun encodeLogs(logs: List<DailyLogEntry>): String {
        val array = JSONArray()
        logs.take(100).forEach { entry ->
            val obj = JSONObject()
            obj.put("id", entry.id)
            obj.put("type", entry.type.name)
            obj.put("label", entry.label)
            obj.put("delta", entry.delta)
            obj.put("timestampMillis", entry.timestampMillis)
            array.put(obj)
        }
        return array.toString()
    }

    private fun decodeLogs(raw: String): List<DailyLogEntry> {
        return try {
            val array = JSONArray(raw)
            buildList {
                for (i in 0 until array.length()) {
                    val obj = array.getJSONObject(i)
                    val typeName = obj.optString("type", LogType.RESIST.name)
                    val type = runCatching { LogType.valueOf(typeName) }.getOrDefault(LogType.RESIST)
                    add(
                        DailyLogEntry(
                            id = obj.optString("id", UUID.randomUUID().toString()),
                            type = type,
                            label = obj.optString("label", ""),
                            delta = obj.optInt("delta", 0),
                            timestampMillis = obj.optLong("timestampMillis", System.currentTimeMillis())
                        )
                    )
                }
            }
        } catch (_: Exception) {
            emptyList()
        }
    }

    companion object {
        private const val PREFS_NAME = "brainrot_prefs"
        private const val KEY_BRAIN_HEALTH = "brain_health"
        private const val KEY_SAVED_COUNT = "saved_count"
        private const val KEY_STREAK_DAYS = "focus_streak_days"
        private const val KEY_BLOCKED_APPS = "blocked_apps"
        private const val KEY_DAILY_LOGS = "daily_logs"
    }
}
