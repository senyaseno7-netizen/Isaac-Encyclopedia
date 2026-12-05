package com.example.it

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.graphics.Color
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val webView = WebView(this)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.allowFileAccess = true

        webView.setBackgroundColor(Color.parseColor("#111116"))
        webView.webViewClient = WebViewClient()

        // Подключаем мост для работы с буфером обмена
        webView.addJavascriptInterface(WebAppInterface(), "AndroidBridge")

        setContentView(webView)
        webView.loadUrl("file:///android_asset/index.html")
    }

    inner class WebAppInterface {
        @JavascriptInterface
        fun copyToClipboard(text: String) {
            val clipboard = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            val clip = ClipData.newPlainText("Isaac Save", text)
            clipboard.setPrimaryClip(clip)

            // Показываем уведомление, что всё скопировано
            runOnUiThread {
                Toast.makeText(this@MainActivity, "Сохранение скопировано в буфер обмена!", Toast.LENGTH_LONG).show()
            }
        }
    }
}