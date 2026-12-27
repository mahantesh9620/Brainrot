package com.brainrot.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.animateIntAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.History
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.LocalFireDepartment
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material.icons.rounded.VerifiedUser
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private val BgCanvas = Color(0xFF0F1115)
private val CardSurface = Color(0xFF1A1E26)
private val ElevatedSurface = Color(0xFF222731)
private val SubtleBorder = Color(0xFF2A303C)
private val TextPrimary = Color(0xFFF5F7FA)
private val TextSecondary = Color(0xFFB0B7C3)
private val HealthyGreen = Color(0xFF4CAF50)
private val WarningAmber = Color(0xFFFFC107)
private val CriticalRed = Color(0xFFF44336)

private data class BrainStatus(
    val emoji: String,
    val label: String,
    val color: Color,
    val description: String
)

private fun brainStatusFor(health: Int): BrainStatus = when {
    health >= 80 -> BrainStatus(
        emoji = "🧠✨",
        label = "Thriving & Focused",
        color = HealthyGreen,
        description = "Your attention span is sharp and well-protected today."
    )
    health >= 40 -> BrainStatus(
        emoji = "🧠🌫️",
        label = "Slightly Foggy",
        color = WarningAmber,
        description = "A few short breaks are adding up. Try a quick focus session."
    )
    else -> BrainStatus(
        emoji = "🧠🫠",
        label = "Brainrot Critical!",
        color = CriticalRed,
        description = "Too much scrolling right now. Step back and reset with focus."
    )
}

private enum class BrainrotTab(val label: String, val icon: ImageVector) {
    Dashboard("Home", Icons.Rounded.Home),
    Focus("Focus", Icons.Rounded.Timer),
    History("Logs", Icons.Rounded.History)
}

private val BrainrotColorScheme = darkColorScheme(
    primary = HealthyGreen,
    onPrimary = Color(0xFF0B140C),
    background = BgCanvas,
    onBackground = TextPrimary,
    surface = CardSurface,
    onSurface = TextPrimary,
    surfaceVariant = ElevatedSurface,
    onSurfaceVariant = TextSecondary,
    outline = SubtleBorder,
    error = CriticalRed
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme(colorScheme = BrainrotColorScheme) {
                BrainrotApp()
            }
        }
    }
}

@Composable
private fun BrainrotApp() {
    val context = LocalContext.current
    val prefs = remember { BrainrotPrefs(context) }
    var state by remember { mutableStateOf(prefs.load()) }
    var currentTab by remember { mutableStateOf(BrainrotTab.Dashboard) }
    var interventionApp by remember { mutableStateOf<String?>(null) }

    // Persistent focus timer state across tab switches
    var selectedMinutes by remember { mutableIntStateOf(25) }
    var remainingSeconds by remember { mutableIntStateOf(25 * 60) }
    var isTimerRunning by remember { mutableStateOf(false) }
    var isTimerCompleted by remember { mutableStateOf(false) }
    var timerEndMillis by remember { mutableLongStateOf(0L) }

    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    fun updateAndSave(next: BrainrotUiState) {
        state = next
        prefs.save(next)
    }

    fun showMessage(message: String) {
        scope.launch {
            snackbarHostState.currentSnackbarData?.dismiss()
            snackbarHostState.showSnackbar(message)
        }
    }

    fun appendLog(type: LogType, label: String, delta: Int, incrementSaved: Boolean) {
        val entry = DailyLogEntry(type = type, label = label, delta = delta)
        val nextHealth = (state.brainHealth + delta).coerceIn(0, 100)
        val nextSaved = if (incrementSaved) state.savedCount + 1 else state.savedCount
        updateAndSave(
            state.copy(
                brainHealth = nextHealth,
                savedCount = nextSaved,
                dailyLogs = (listOf(entry) + state.dailyLogs).take(100)
            )
        )
    }

    fun openIntervention(app: String? = null) {
        val chosen = app ?: state.blockedApps.ifEmpty { ALL_TRACKED_APPS.toSet() }.random()
        interventionApp = chosen
    }

    // Wall-clock accurate countdown loop
    LaunchedEffect(isTimerRunning, selectedMinutes) {
        while (isTimerRunning) {
            val leftMs = timerEndMillis - System.currentTimeMillis()
            val leftSecs = ((leftMs + 999) / 1000).toInt()
            if (leftSecs <= 0) {
                isTimerRunning = false
                isTimerCompleted = true
                remainingSeconds = 0
                timerEndMillis = 0L
                appendLog(
                    type = LogType.FOCUS,
                    label = "Completed ${selectedMinutes}m Focus (+10%)",
                    delta = 10,
                    incrementSaved = true
                )
                showMessage("Focus complete! Brain Health +10%")
                break
            } else {
                remainingSeconds = leftSecs
            }
            delay(250L)
        }
    }

    val status = brainStatusFor(state.brainHealth)
    val animatedStatusColor by animateColorAsState(
        targetValue = status.color,
        animationSpec = tween(400),
        label = "statusColor"
    )

    Scaffold(
        containerColor = BgCanvas,
        snackbarHost = { SnackbarHost(snackbarHostState) },
        topBar = {
            Surface(color = BgCanvas) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(start = 20.dp, end = 20.dp, top = 40.dp, bottom = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Brainrot",
                        fontSize = 22.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = TextPrimary
                    )
                    Text(
                        text = "${state.brainHealth}%",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace,
                        color = animatedStatusColor
                    )
                }
            }
        },
        bottomBar = {
            NavigationBar(
                containerColor = CardSurface,
                tonalElevation = 0.dp
            ) {
                BrainrotTab.entries.forEach { tab ->
                    val selected = currentTab == tab
                    NavigationBarItem(
                        selected = selected,
                        onClick = { currentTab = tab },
                        icon = { Icon(tab.icon, contentDescription = tab.label) },
                        label = { Text(tab.label, maxLines = 1) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = HealthyGreen,
                            selectedTextColor = TextPrimary,
                            unselectedIconColor = TextSecondary,
                            unselectedTextColor = TextSecondary,
                            indicatorColor = HealthyGreen.copy(alpha = 0.18f)
                        )
                    )
                }
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(BgCanvas)
        ) {
            when (currentTab) {
                BrainrotTab.Dashboard -> DashboardScreen(
                    state = state,
                    onToggleApp = { app ->
                        val nextBlocked = if (app in state.blockedApps) {
                            state.blockedApps - app
                        } else {
                            state.blockedApps + app
                        }
                        updateAndSave(state.copy(blockedApps = nextBlocked))
                    },
                    onTestIntervention = { app -> openIntervention(app) },
                    onOpenTimer = { currentTab = BrainrotTab.Focus }
                )

                BrainrotTab.Focus -> FocusTimerScreen(
                    brainHealth = state.brainHealth,
                    selectedMinutes = selectedMinutes,
                    remainingSeconds = remainingSeconds,
                    isRunning = isTimerRunning,
                    isCompleted = isTimerCompleted,
                    focusLogs = state.dailyLogs.filter { it.type == LogType.FOCUS },
                    onSelectPreset = { mins ->
                        isTimerRunning = false
                        isTimerCompleted = false
                        timerEndMillis = 0L
                        selectedMinutes = mins
                        remainingSeconds = mins * 60
                    },
                    onStart = {
                        val secs = if (isTimerCompleted || remainingSeconds <= 0) {
                            selectedMinutes * 60
                        } else {
                            remainingSeconds
                        }
                        isTimerCompleted = false
                        remainingSeconds = secs
                        timerEndMillis = System.currentTimeMillis() + secs * 1000L
                        isTimerRunning = true
                    },
                    onPause = {
                        if (timerEndMillis > 0L) {
                            remainingSeconds = ((timerEndMillis - System.currentTimeMillis() + 999) / 1000)
                                .toInt()
                                .coerceAtLeast(0)
                        }
                        timerEndMillis = 0L
                        isTimerRunning = false
                    },
                    onReset = {
                        isTimerRunning = false
                        isTimerCompleted = false
                        timerEndMillis = 0L
                        remainingSeconds = selectedMinutes * 60
                    }
                )

                BrainrotTab.History -> HistoryScreen(
                    logs = state.dailyLogs,
                    blockedApps = state.blockedApps,
                    onSimulate = { app -> openIntervention(app) },
                    onResetStats = {
                        isTimerRunning = false
                        isTimerCompleted = false
                        timerEndMillis = 0L
                        remainingSeconds = selectedMinutes * 60
                        updateAndSave(
                            BrainrotUiState(
                                brainHealth = 85,
                                savedCount = 0,
                                focusStreakDays = 1,
                                blockedApps = state.blockedApps.ifEmpty { DEFAULT_BLOCKED_APPS },
                                dailyLogs = emptyList()
                            )
                        )
                        showMessage("Daily stats reset to defaults")
                    }
                )
            }
        }
    }

    interventionApp?.let { appName ->
        InterventionModalDialog(
            appName = appName,
            brainHealth = state.brainHealth,
            onResist = {
                appendLog(
                    type = LogType.RESIST,
                    label = "Resisted $appName (+3%)",
                    delta = 3,
                    incrementSaved = true
                )
                interventionApp = null
                showMessage("Resisted $appName · Brain Health +3%")
            },
            onAllowBreak = {
                appendLog(
                    type = LogType.BREAK,
                    label = "Took 5-min $appName break (-5%)",
                    delta = -5,
                    incrementSaved = false
                )
                interventionApp = null
                showMessage("5-min $appName break · Brain Health -5%")
            },
            onDismiss = { interventionApp = null }
        )
    }
}

@Composable
private fun DashboardScreen(
    state: BrainrotUiState,
    onToggleApp: (String) -> Unit,
    onTestIntervention: (String?) -> Unit,
    onOpenTimer: () -> Unit
) {
    val status = brainStatusFor(state.brainHealth)
    val animatedHealth by animateIntAsState(
        targetValue = state.brainHealth,
        animationSpec = tween(durationMillis = 420, easing = FastOutSlowInEasing),
        label = "animatedHealth"
    )
    val animatedProgress by animateFloatAsState(
        targetValue = state.brainHealth / 100f,
        animationSpec = tween(durationMillis = 450, easing = FastOutSlowInEasing),
        label = "animatedProgress"
    )
    val accentColor by animateColorAsState(
        targetValue = status.color,
        animationSpec = tween(durationMillis = 400),
        label = "accentColor"
    )

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = CardSurface),
                border = BorderStroke(1.dp, SubtleBorder)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(78.dp)
                                .clip(RoundedCornerShape(20.dp))
                                .background(accentColor.copy(alpha = 0.14f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(text = status.emoji, fontSize = 30.sp)
                        }

                        Spacer(modifier = Modifier.width(16.dp))

                        Column {
                            Text(
                                text = "Brain Health",
                                fontSize = 12.sp,
                                color = TextSecondary
                            )
                            Text(
                                text = "$animatedHealth%",
                                fontSize = 44.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = TextPrimary,
                                lineHeight = 46.sp
                            )
                            Text(
                                text = status.label,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = accentColor
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = status.description,
                        fontSize = 13.sp,
                        color = TextSecondary,
                        lineHeight = 19.sp
                    )

                    Spacer(modifier = Modifier.height(18.dp))
                    LinearProgressIndicator(
                        progress = { animatedProgress },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(10.dp)
                            .clip(RoundedCornerShape(5.dp)),
                        color = accentColor,
                        trackColor = BgCanvas
                    )

                    Spacer(modifier = Modifier.height(6.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("0%", fontSize = 11.sp, color = TextSecondary)
                        Text("40% Foggy", fontSize = 11.sp, color = TextSecondary)
                        Text("80% Thriving", fontSize = 11.sp, color = TextSecondary)
                        Text("100%", fontSize = 11.sp, color = TextSecondary)
                    }

                    Spacer(modifier = Modifier.height(18.dp))
                    Button(
                        onClick = { onTestIntervention(null) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(50.dp),
                        shape = RoundedCornerShape(16.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = HealthyGreen,
                            contentColor = Color(0xFF0B140C)
                        )
                    ) {
                        Icon(
                            Icons.Rounded.Shield,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Test Intervention", fontWeight = FontWeight.Bold)
                    }

                    Spacer(modifier = Modifier.height(10.dp))
                    OutlinedButton(
                        onClick = onOpenTimer,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp),
                        shape = RoundedCornerShape(16.dp),
                        border = BorderStroke(1.dp, SubtleBorder),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = TextPrimary)
                    ) {
                        Text("Start Focus Timer", fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        // Compact stats row
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                StatCard(
                    modifier = Modifier.weight(1f),
                    title = "Times Resisted",
                    value = state.savedCount.toString(),
                    subtitle = if (state.savedCount == 1) "Impulse stopped" else "Impulses stopped",
                    icon = Icons.Rounded.VerifiedUser,
                    iconTint = HealthyGreen
                )
                StatCard(
                    modifier = Modifier.weight(1f),
                    title = "Focus Streak",
                    value = "${state.focusStreakDays}d",
                    subtitle = "Keep above 40%",
                    icon = Icons.Rounded.LocalFireDepartment,
                    iconTint = WarningAmber
                )
            }
        }

        // Apps to Block
        item {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = CardSurface),
                border = BorderStroke(1.dp, SubtleBorder)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Apps to Block",
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary
                        )
                        Text(
                            text = "${state.blockedApps.size} of ${ALL_TRACKED_APPS.size} guarded",
                            fontSize = 12.sp,
                            color = TextSecondary
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))
                    ALL_TRACKED_APPS.forEachIndexed { index, app ->
                        val isBlocked = app in state.blockedApps
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = app,
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = TextPrimary,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = if (isBlocked) "Guarded" else "Allowed",
                                    fontSize = 12.sp,
                                    color = if (isBlocked) HealthyGreen else TextSecondary
                                )
                            }

                            IconButton(onClick = { onTestIntervention(app) }) {
                                Icon(
                                    imageVector = Icons.Rounded.CheckCircle,
                                    contentDescription = "Check $app",
                                    tint = TextSecondary
                                )
                            }

                            Switch(
                                checked = isBlocked,
                                onCheckedChange = { onToggleApp(app) },
                                colors = SwitchDefaults.colors(
                                    checkedThumbColor = Color.White,
                                    checkedTrackColor = HealthyGreen,
                                    uncheckedThumbColor = Color.White,
                                    uncheckedTrackColor = SubtleBorder
                                )
                            )
                        }

                        if (index < ALL_TRACKED_APPS.lastIndex) {
                            HorizontalDivider(color = SubtleBorder.copy(alpha = 0.6f))
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun StatCard(
    modifier: Modifier = Modifier,
    title: String,
    value: String,
    subtitle: String,
    icon: ImageVector,
    iconTint: Color
) {
    Card(
        modifier = modifier,
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = CardSurface),
        border = BorderStroke(1.dp, SubtleBorder)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(title, fontSize = 12.sp, color = TextSecondary)
                Icon(icon, contentDescription = null, tint = iconTint, modifier = Modifier.size(18.dp))
            }
            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = value,
                fontSize = 30.sp,
                fontWeight = FontWeight.Bold,
                color = TextPrimary
            )
            Text(subtitle, fontSize = 11.sp, color = TextSecondary)
        }
    }
}

@Composable
private fun FocusTimerScreen(
    brainHealth: Int,
    selectedMinutes: Int,
    remainingSeconds: Int,
    isRunning: Boolean,
    isCompleted: Boolean,
    focusLogs: List<DailyLogEntry>,
    onSelectPreset: (Int) -> Unit,
    onStart: () -> Unit,
    onPause: () -> Unit,
    onReset: () -> Unit
) {
    val totalSeconds = selectedMinutes * 60
    val progress = if (totalSeconds > 0) {
        ((totalSeconds - remainingSeconds).toFloat() / totalSeconds).coerceIn(0f, 1f)
    } else 0f

    val animatedSweep by animateFloatAsState(
        targetValue = progress * 360f,
        animationSpec = tween(350),
        label = "timerSweep"
    )
    val ringColor = if (isRunning || isCompleted) HealthyGreen else brainStatusFor(brainHealth).color

    val mins = remainingSeconds / 60
    val secs = remainingSeconds % 60
    val clockText = String.format(Locale.US, "%02d:%02d", mins, secs)

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = CardSurface),
                border = BorderStroke(1.dp, SubtleBorder)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(15, 25, 45).forEach { minutes ->
                            FilterChip(
                                selected = selectedMinutes == minutes,
                                onClick = { onSelectPreset(minutes) },
                                label = { Text("${minutes}m") },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = ElevatedSurface,
                                    selectedLabelColor = TextPrimary,
                                    containerColor = BgCanvas,
                                    labelColor = TextSecondary
                                )
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(28.dp))
                    Box(
                        modifier = Modifier.size(220.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Canvas(modifier = Modifier.fillMaxSize()) {
                            drawArc(
                                color = BgCanvas,
                                startAngle = -90f,
                                sweepAngle = 360f,
                                useCenter = false,
                                style = Stroke(width = 14.dp.toPx(), cap = StrokeCap.Round)
                            )
                            drawArc(
                                color = ringColor,
                                startAngle = -90f,
                                sweepAngle = animatedSweep,
                                useCenter = false,
                                style = Stroke(width = 14.dp.toPx(), cap = StrokeCap.Round)
                            )
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                text = when {
                                    isCompleted -> "Session complete"
                                    isRunning -> "Focusing"
                                    remainingSeconds < totalSeconds -> "Paused"
                                    selectedMinutes == 25 -> "Pomodoro"
                                    else -> "Ready"
                                },
                                fontSize = 12.sp,
                                color = TextSecondary
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = clockText,
                                fontSize = 44.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace,
                                color = TextPrimary
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "+10% Brain Health",
                                fontSize = 12.sp,
                                color = HealthyGreen
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(28.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        if (isRunning) {
                            Button(
                                onClick = onPause,
                                modifier = Modifier
                                    .weight(1f)
                                    .height(50.dp),
                                shape = RoundedCornerShape(16.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = WarningAmber,
                                    contentColor = Color(0xFF161202)
                                )
                            ) {
                                Icon(Icons.Rounded.Pause, contentDescription = null)
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Pause", fontWeight = FontWeight.Bold)
                            }
                        } else {
                            Button(
                                onClick = onStart,
                                modifier = Modifier
                                    .weight(1f)
                                    .height(50.dp),
                                shape = RoundedCornerShape(16.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = HealthyGreen,
                                    contentColor = Color(0xFF0B140C)
                                )
                            ) {
                                Icon(Icons.Rounded.PlayArrow, contentDescription = null)
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    if (isCompleted) "Restart" else if (remainingSeconds < totalSeconds) "Resume" else "Start",
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }

                        OutlinedButton(
                            onClick = onReset,
                            modifier = Modifier.height(50.dp),
                            shape = RoundedCornerShape(16.dp),
                            border = BorderStroke(1.dp, SubtleBorder),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = TextPrimary)
                        ) {
                            Icon(Icons.Rounded.Refresh, contentDescription = "Reset")
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Reset")
                        }
                    }
                }
            }
        }

        if (focusLogs.isNotEmpty()) {
            item {
                Card(
                    shape = RoundedCornerShape(24.dp),
                    colors = CardDefaults.cardColors(containerColor = CardSurface),
                    border = BorderStroke(1.dp, SubtleBorder)
                ) {
                    Column(modifier = Modifier.padding(20.dp)) {
                        Text(
                            "Completed Sessions",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary
                        )
                        Spacer(modifier = Modifier.height(10.dp))
                        focusLogs.take(5).forEach { log ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(log.label, color = TextPrimary, fontSize = 14.sp)
                                Text(
                                    "+${log.delta}%",
                                    color = HealthyGreen,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun HistoryScreen(
    logs: List<DailyLogEntry>,
    blockedApps: Set<String>,
    onSimulate: (String) -> Unit,
    onResetStats: () -> Unit
) {
    var showConfirmReset by remember { mutableStateOf(false) }
    val formatter = remember { SimpleDateFormat("h:mm a", Locale.getDefault()) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = CardSurface),
                border = BorderStroke(1.dp, SubtleBorder)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                "Intervention History",
                                fontSize = 17.sp,
                                fontWeight = FontWeight.Bold,
                                color = TextPrimary
                            )
                            Text(
                                "${logs.size} logged today",
                                fontSize = 12.sp,
                                color = TextSecondary
                            )
                        }

                        OutlinedButton(
                            onClick = { showConfirmReset = true },
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.dp, SubtleBorder),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = TextPrimary)
                        ) {
                            Text("Reset Daily Stats", fontSize = 12.sp)
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))
                    if (logs.isEmpty()) {
                        Text(
                            text = "No actions logged yet. Test an intervention or complete a focus session to record progress.",
                            color = TextSecondary,
                            fontSize = 13.sp,
                            modifier = Modifier.padding(vertical = 20.dp)
                        )
                    } else {
                        logs.forEachIndexed { index, entry ->
                            val isPositive = entry.delta >= 0
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = entry.label,
                                        color = TextPrimary,
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                    Text(
                                        text = formatter.format(Date(entry.timestampMillis)),
                                        color = TextSecondary,
                                        fontSize = 12.sp
                                    )
                                }
                                Text(
                                    text = if (isPositive) "+${entry.delta}%" else "${entry.delta}%",
                                    color = if (isPositive) HealthyGreen else CriticalRed,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                            }
                            if (index < logs.lastIndex) {
                                HorizontalDivider(color = SubtleBorder.copy(alpha = 0.6f))
                            }
                        }
                    }
                }
            }
        }

        item {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = CardSurface),
                border = BorderStroke(1.dp, SubtleBorder)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Text(
                        "Simulate App Launch",
                        fontSize = 17.sp,
                        fontWeight = FontWeight.Bold,
                        color = TextPrimary
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    ALL_TRACKED_APPS.forEachIndexed { index, app ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onSimulate(app) }
                                .padding(vertical = 12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(app, color = TextPrimary, fontSize = 15.sp, fontWeight = FontWeight.Medium)
                                Text(
                                    if (app in blockedApps) "Blocking enabled" else "Not blocked",
                                    color = TextSecondary,
                                    fontSize = 12.sp
                                )
                            }
                            Text(
                                "Simulate",
                                color = HealthyGreen,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        if (index < ALL_TRACKED_APPS.lastIndex) {
                            HorizontalDivider(color = SubtleBorder.copy(alpha = 0.6f))
                        }
                    }
                }
            }
        }
    }

    if (showConfirmReset) {
        AlertDialog(
            onDismissRequest = { showConfirmReset = false },
            containerColor = CardSurface,
            title = { Text("Reset daily stats?", color = TextPrimary) },
            text = {
                Text(
                    "This restores Brain Health to 85%, resets Times Resisted to 0, and clears today's log entries.",
                    color = TextSecondary
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        onResetStats()
                        showConfirmReset = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = CriticalRed, contentColor = Color.White)
                ) {
                    Text("Reset")
                }
            },
            dismissButton = {
                TextButton(onClick = { showConfirmReset = false }) {
                    Text("Cancel", color = TextSecondary)
                }
            }
        )
    }
}

@Composable
private fun InterventionModalDialog(
    appName: String,
    brainHealth: Int,
    onResist: () -> Unit,
    onAllowBreak: () -> Unit,
    onDismiss: () -> Unit
) {
    val status = brainStatusFor(brainHealth)
    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xE607080B))
                .padding(20.dp),
            contentAlignment = Alignment.Center
        ) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(28.dp),
                colors = CardDefaults.cardColors(containerColor = CardSurface),
                border = BorderStroke(1.dp, SubtleBorder)
            ) {
                Box(modifier = Modifier.fillMaxWidth()) {
                    IconButton(
                        onClick = onDismiss,
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .padding(8.dp)
                    ) {
                        Icon(Icons.Rounded.Close, contentDescription = "Close", tint = TextSecondary)
                    }

                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 24.dp, vertical = 32.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Box(
                            modifier = Modifier
                                .size(92.dp)
                                .clip(RoundedCornerShape(24.dp))
                                .background(status.color.copy(alpha = 0.16f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(status.emoji, fontSize = 36.sp)
                        }

                        Spacer(modifier = Modifier.height(14.dp))
                        Text(
                            text = "$brainHealth% · ${status.label}",
                            color = status.color,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.SemiBold
                        )

                        Spacer(modifier = Modifier.height(20.dp))
                        Text(
                            text = "Do you really want to open $appName?",
                            color = TextPrimary,
                            fontSize = 24.sp,
                            fontWeight = FontWeight.Bold,
                            textAlign = TextAlign.Center,
                            lineHeight = 30.sp
                        )

                        Spacer(modifier = Modifier.height(10.dp))
                        Text(
                            text = "Take a slow breath. Closing it now protects your streak and lifts your Brain Health.",
                            color = TextSecondary,
                            fontSize = 14.sp,
                            textAlign = TextAlign.Center
                        )

                        Spacer(modifier = Modifier.height(28.dp))
                        Button(
                            onClick = onResist,
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(54.dp),
                            shape = RoundedCornerShape(16.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = HealthyGreen,
                                contentColor = Color(0xFF0B140C)
                            )
                        ) {
                            Icon(Icons.Rounded.Shield, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Close App (Save Brain +3%)", fontWeight = FontWeight.Bold)
                        }

                        Spacer(modifier = Modifier.height(12.dp))
                        OutlinedButton(
                            onClick = onAllowBreak,
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(54.dp),
                            shape = RoundedCornerShape(16.dp),
                            border = BorderStroke(1.dp, SubtleBorder),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = TextPrimary)
                        ) {
                            Icon(
                                Icons.Rounded.Schedule,
                                contentDescription = null,
                                tint = TextSecondary,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Allow 5-Min Break (-5%)", fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }
        }
    }
}
