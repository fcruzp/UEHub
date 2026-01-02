# UE Project Hub - Documentación Técnica de Referencia

Este documento sirve como "Contexto Maestro" para que cualquier IA o desarrollador comprenda la arquitectura y el estado de desarrollo de la aplicación **UE Project Hub**.

## 1. Visión del Proyecto
Una alternativa avanzada al *Epic Games Launcher* centrada en la gestión profunda de metadatos, tareas de proyecto y mantenimiento de archivos `.uproject` para desarrolladores de Unreal Engine.

## 2. Estado Actual del Desarrollo
- **Frontend:** 90% Completado (React + Tailwind CSS).
- **Backend (Python/SQLite):** **PENDIENTE DE INTEGRACIÓN**.
- **Data Layer:** Actualmente utiliza `MOCK_DATA` y simulación de latencia en `services/api.ts`.
- **Lógica de Escaneo:** Simulada mediante un modal flotante (`ScanningModal.tsx`) que ejecuta una secuencia de logs predefinidos.

## 3. Arquitectura de Datos (Types.ts)
El sistema gira en torno a tres entidades principales:
- `UEProject`: Contiene la data extraída del archivo `.uproject` (Plugins, Engine version) y metadatos personalizados (Status, Tags, Assets detectados).
- `ProjectTask`: Sistema interno de gestión de tareas (todo/doing/done) con seguimiento de progreso.
- `User`: Sistema de roles (Admin/Dev/Guest) para control de acceso simple.

## 4. Lógica de Negocio Crítica (Para implementar en Backend)
### Escaneo de Proyectos:
1. Recorrer `scanningPaths` definidos por el usuario.
2. Identificar archivos con extensión `.uproject`.
3. **Parseo:** Leer el JSON interno del archivo (FileVersion, EngineAssociation, etc.).
4. **Thumbnail:**
   - Prioridad 1: `{ProjectName}.png` en la carpeta root.
   - Prioridad 2: Captura más reciente en `{Root}/Saved/AutoScreenshot.png` o similar.
5. **Inventario de Assets:** Escanear la carpeta `{Root}/Content/` para listar subcarpetas (indicador de packs de assets de terceros).

### Lanzamiento del Editor:
El backend debe ejecutar un subproceso:
`"{enginePath}" "{uprojectPath}"`

## 5. Pendientes para la siguiente fase (Integración Real)
- [ ] Sustituir `ApiService.ts` con llamadas `fetch` reales al backend Python (Flask/FastAPI).
- [ ] Implementar el "Escaneo On-Demand" real que persista los resultados en SQLite.
- [ ] Implementar la edición física del archivo `.uproject` con creación automática de backup `.uproject.bak`.
- [ ] Persistencia de Ajustes y Usuarios en la base de datos local.

## 6. Stack Tecnológico Utilizado
- **UI:** Tailwind CSS (Dark Theme "Futuristic Blue").
- **Icons:** Lucide-React.
- **State Management:** React Hooks (useState, useEffect, useCallback, useRef).
- **Localization:** Sistema simple de i18n en `constants.tsx` (ES/EN).

'Para que no haya problemas con la ejecución de scripts de Python en Windows'
`Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

---
*Nota para la IA: Al trabajar en esta aplicación, mantén la estética "Dark/Cyberpunk" y prioriza la legibilidad del código ES6. No intentes modificar la lógica de escaneo simulada sin tener el puente del backend listo.*
