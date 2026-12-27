plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.localshare.lite"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.localshare.lite"
        minSdk = 21
        targetSdk = 35
        versionCode = 1
        versionName = "0.1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    // Same Java server and same guest web page as the full app: nothing is copied.
    sourceSets["main"].java.srcDir("../app/src/main/java/com/localshare/app/server")
    sourceSets["main"].assets.srcDir("../app/src/main/assets")
    androidResources { noCompress += listOf("js", "html") }
    packaging { resources.excludes += setOf("/META-INF/{AL2.0,LGPL2.1}", "/META-INF/*.version", "DebugProbesKt.bin", "kotlin-tooling-metadata.json") }
}

// No dependencies on purpose: smaller APK, faster start, less memory.
