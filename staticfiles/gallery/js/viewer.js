import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function loadModel(containerId, modelUrl) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // 1. Сцена
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f5f5);

    // 2. Камера
    const camera = new THREE.PerspectiveCamera(45, 
        container.clientWidth / container.clientHeight, 0.1, 100);

    // 3. Рендерер
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    container.innerHTML = ''; // Очищаем контейнер
    container.appendChild(renderer.domElement);

    // 4. Контроль
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 0.5;
    controls.maxDistance = 20;

    // 5. Окружение (Свет)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment()).texture;

 // ===== 1. ГЕНЕРИРУЕМ HTML ЛОАДЕРА ПРОГРАММНО =====
    const loaderDiv = document.createElement('div');
    loaderDiv.className = 'loader-overlay';
    loaderDiv.innerHTML = `
        <div style="color: #666; font-size: 0.9rem;">Loading...</div>
        <div class="progress-bar">
            <div class="progress-fill"></div>
        </div>
    `;
    container.appendChild(loaderDiv);
    
    // Находим полоску, чтобы менять её ширину
    const progressFill = loaderDiv.querySelector('.progress-fill');
    // =================================================

    // 6. Загрузка модели
    const loader = new GLTFLoader();
    loader.load(
        modelUrl,
        // A. ON LOAD (УСПЕХ)
        (gltf) => {
            const model = gltf.scene;
            fitCameraToObject(camera, model, controls);
            scene.add(model);
            
            // ===== СКРЫВАЕМ ЛОАДЕР =====
            loaderDiv.style.opacity = '0';
            setTimeout(() => {
                loaderDiv.remove(); // удаляем из DOM через 0.3 сек
            }, 300);
            // ===========================
        },
        // B. ON PROGRESS (ПРОГРЕСС)
        (xhr) => {
            // xhr.total - общий вес файла в байтах
            // xhr.loaded - сколько скачалось
            if (xhr.total > 0) {
                const percent = (xhr.loaded / xhr.total) * 100;
                progressFill.style.width = percent + '%';
            }
        },
        // C. ON ERROR (ОШИБКА)
        (error) => {
            console.error('Ошибка загрузки:', error);
            loaderDiv.innerHTML = `
                <div class="error-msg">
                    ✖ Ошибка загрузки<br>
                    <small>Проверьте файл</small>
                </div>
            `;
        }
    );

    // 7. Анимация
    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }
    animate();

    // 8. Resize
    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

// Вспомогательная функция центровки
function fitCameraToObject(camera, object, controls) {
    const box = new THREE.Box3().setFromObject(object);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);

    // Сдвигаем модель в центр
    object.position.x = -center.x;
    object.position.y = -center.y;
    object.position.z = -center.z;

    // Ставим камеру
    const fov = camera.fov * (Math.PI / 180);
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 1.5;

    camera.position.set(cameraZ, cameraZ * 0.5, cameraZ);
    camera.lookAt(0, 0, 0);

    // ВАЖНО: Обновляем цель контроллера, чтобы вращение было вокруг центра модели
    controls.target.set(0, 0, 0);
    controls.update();
}












// // gallery/static/gallery/js/viewer.js
// // 1. Импортируем Three.js по имени из Import Map
// import * as THREE from 'three';
// // Подключаем "грузчика" для формата GLB
// import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
// import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
// import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
// // И нам понадобится PMREMGenerator (преобразует окружение в карту света)
// // Он уже встроен в THREE, импортировать отдельно не надо.

// // 2. Экспортируем главную функцию
// // Она принимает ID HTML-элемента, в который нужно вставить 3D
// export function loadModel(containerId, modelUrl) {

//     const container = document.getElementById(containerId);
//     if (!container) return;

//     // 1. Стандартная настройка сцены (как в прошлый раз)
//     // --- А. СЦЕНА ---
//     const scene = new THREE.Scene();
//     scene.background = new THREE.Color(0xf5f5f5); // Светло-серый фон

//     // --- Б. КАМЕРА ---
//     // Угол обзора 75, пропорции как у контейнера, видеть от 0.1 до 1000 метров
//     const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);


//     // --- В. РЕНДЕРЕР (Художник) ---
//     const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
//     renderer.setSize(container.clientWidth, container.clientHeight);
//     renderer.setPixelRatio(window.devicePixelRatio); // Для четкости на Retina экранах
//     renderer.outputColorSpace = THREE.SRGBColorSpace; // ВАЖНО для GLTF!

//     // Вставляем "холст" (canvas) внутрь нашего div
//     container.innerHTML = ''; 
//     container.appendChild(renderer.domElement);

//     // --- ДОБАВЛЯЕМ УПРАВЛЕНИЕ ---
//     const controls = new OrbitControls(camera, renderer.domElement);

//     // Включаем инерцию (damping), чтобы вращение было плавным, как в Sketchfab
//     controls.enableDamping = true;
//     //controls.dampingFactor = 0.05;
    
//     // Ограничиваем зум (чтобы не улететь сквозь модель)
//     controls.minDistance = 0.1;
//     controls.maxDistance = 50;


//     // 2. Свет (ВАЖНО! Без него модель будет черной)
//     // const ambientLight = new THREE.AmbientLight(0xffffff, 1); // Мягкий свет
//     // scene.add(ambientLight);

//     // const dirLight = new THREE.DirectionalLight(0xffffff, 2); // Солнце
//     // dirLight.position.set(5, 10, 7);
//     // scene.add(dirLight);

//     // --- НОВЫЙ PRO СВЕТ ---
//     // PMREMGenerator генерирует карту окружения из сцены
//     const pmremGenerator = new THREE.PMREMGenerator(renderer);
//     // pmremGenerator.compileEquirectangularShader();
//     // // Создаем нейтральную "комнату"
//     // const roomEnvironment = new RoomEnvironment();
//     // // Говорим сцене: "Используй эту комнату как источник света и отражений"
//     // scene.environment = pmremGenerator.fromScene(roomEnvironment).texture;
//     scene.environment = pmremGenerator.fromScene(new RoomEnvironment(renderer)).texture;

//     // 3. Загрузка Модели
//     const loader = new GLTFLoader();
//     let loadedModel = null; // Создайте переменную

//     loader.load(
//         modelUrl, // URL, который пришел из Django
//         (gltf) => {
//             // --- SUCCESS ---
//             const model = gltf.scene;
//             loadedModel = gltf.scene;
//             // Здесь будет магия центровки (Шаг 2)
//             fitCameraToObject(camera, model, 1.5);

//             scene.add(loadedModel);

//         },
//         undefined, // Progress (можно пропустить)
//         (error) => {
//             // --- ERROR ---
//             console.error('Ошибка загрузки:', error);
//             container.innerHTML = '❌ Error';
//         }
//     );

//     // 4. Анимация (Loop)
//     function animate() {
//         requestAnimationFrame(animate);

//         // ОБЯЗАТЕЛЬНО: Обновляем контроллер в каждом кадре
//         controls.update();

//         // Авто-вращение ЗАКОММЕНТИРОВАНО, чтобы не конфликтовать с мышкой
//         //if (loadedModel) {
//         //loadedModel.rotation.y += 0.005; // Медленное вращение
//         //}

//         renderer.render(scene, camera);
//         // Можно добавить медленное вращение всей сцены или только модели
//         // scene.rotation.y += 0.005;
//     }
//     animate();

//     // Обработка изменения размера окна
//     window.addEventListener('resize', () => {
//         // Обновляем параметры камеры
//         camera.aspect = container.clientWidth / container.clientHeight;
//         camera.updateProjectionMatrix();

//     // Обновляем размер холста
//         renderer.setSize(container.clientWidth, container.clientHeight);
//     });



//     // Запуск
//     //animate();
//     //console.log("3D сцена запущена в", containerId);
// }

// function fitCameraToObject(camera, object, offset = 1.25) {
//     // 1. Вычисляем Bounding Box (коробку, в которую влезает модель)
//     const boundingBox = new THREE.Box3();
//     boundingBox.setFromObject(object);

//     // 2. Находим центр этой коробки и её размер
//     const center = boundingBox.getCenter(new THREE.Vector3());
//     const size = boundingBox.getSize(new THREE.Vector3());

//     // 3. Самая длинная сторона модели (чтобы точно влезла)
//     const maxDim = Math.max(size.x, size.y, size.z);

//     // 4. Смещаем саму модель так, чтобы её центр стал в 0,0,0
//     // Вместо того чтобы двигать камеру за моделью, проще притянуть модель к центру мира
//     object.position.x = -center.x;
//     object.position.y = -center.y; // Теперь модель стоит на "полу" центра
//     object.position.z = -center.z;

//     // 5. Отодвигаем камеру назад
//     // Немного тригонометрии: вычисляем дистанцию в зависимости от угла обзора (FOV)
//     const fov = camera.fov * (Math.PI / 180);
//     let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));

//     // Умножаем на коэффициент (offset), чтобы модель не упиралась в края экрана
//     cameraZ *= offset;

//     // Устанавливаем камеру
    
//     camera.position.set(0, maxDim * 0.5, cameraZ); // Чуть выше центра

//     // Камера должна смотреть в центр мира (где теперь стоит модель)
//     camera.lookAt(0, 0, 0);

//     // Обновляем параметры камеры
//     camera.updateProjectionMatrix();
// }