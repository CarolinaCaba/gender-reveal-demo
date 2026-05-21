// ========== INICIALIZAR CARRUSEL SWIPER ==========
const swiper = new Swiper('.mySwiper', {
    loop: true,
    autoplay: {
        delay: 4000,
        disableOnInteraction: false,
    },
    pagination: {
        el: '.swiper-pagination',
        clickable: true,
    },
    navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
    },
    effect: 'slide',
    speed: 800,
});

// ========== APUESTAS (INTERACTIVIDAD) ==========
const btnNino = document.getElementById('btnNino');
const btnNina = document.getElementById('btnNina');
const resultadoApuesta = document.getElementById('resultadoApuesta');

function guardarApuesta(tipo) {
    const apuesta = {
        tipo: tipo,
        fecha: new Date().toLocaleString('es-BO', { timeZone: 'America/La_Paz' })
    };
    
    localStorage.setItem('genderRevealApuesta', JSON.stringify(apuesta));
    
    if (tipo === 'niño') {
        resultadoApuesta.innerHTML = '💙 ¡Gracias por apostar a niño! 💙<br>Ven a descubrir si acertaste el 15 de Junio.';
        resultadoApuesta.style.background = '#e0f7fa';
        resultadoApuesta.style.color = '#006064';
    } else {
        resultadoApuesta.innerHTML = '💖 ¡Gracias por apostar a niña! 💖<br>Ven a descubrir si acertaste el 15 de Junio.';
        resultadoApuesta.style.background = '#fce4ec';
        resultadoApuesta.style.color = '#880e4f';
    }
    
    resultadoApuesta.style.display = 'block';
    
    setTimeout(() => {
        resultadoApuesta.style.display = 'none';
    }, 5000);
}

if (btnNino) btnNino.addEventListener('click', () => guardarApuesta('niño'));
if (btnNina) btnNina.addEventListener('click', () => guardarApuesta('niña'));

// ========== EFECTOS AL HACER SCROLL ==========
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.detalle-card, .reveal-card, .swiper').forEach(el => {
    if (el) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = '0.6s ease';
        observer.observe(el);
    }
});

// ========== SMOOTH SCROLL PARA ENLACES (si los hay) ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ========== RSVP CON GOOGLE SHEETS ==========
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxfj4JWpZhUVETmPec4WhZltHNOZbICgipJzoBr8La3VCjPnTprQFV7A71cebKTrpH0Wg/exec';

const btnConfirmar = document.getElementById('btnConfirmar');
const mensajeDiv = document.getElementById('mensajeConfirmacion');
const nombreInput = document.getElementById('nombre');
const acompanantesSelect = document.getElementById('acompanantes');
const radiosAsistencia = document.querySelectorAll('input[name="asistencia"]');

async function enviarConfirmacion() {
    const nombre = nombreInput.value.trim();
    const acompanantes = acompanantesSelect.value;
    let asistencia = 'si';
    
    for (const radio of radiosAsistencia) {
        if (radio.checked) {
            asistencia = radio.value;
            break;
        }
    }
    
    if (!nombre) {
        mostrarMensaje('💖 Por favor, ingresa tu nombre completo', 'error');
        return;
    }
    
    btnConfirmar.disabled = true;
    btnConfirmar.innerHTML = 'Enviando... <i class="fas fa-spinner fa-pulse"></i>';
    
    const datos = {
        nombre: nombre,
        acompanantes: acompanantes,
        asistencia: asistencia,
        fecha_registro: new Date().toLocaleString('es-BO', { timeZone: 'America/La_Paz' }),
        evento: 'gender_reveal',
        token: 'demo_' + Date.now()
    };
    
    try {
        await fetch(APPS_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        
        if (asistencia === 'si') {
            mostrarMensaje(
                `🎈 ¡Gracias ${nombre}! 🎈<br><br>` +
                `Nos alegra mucho que nos acompañarás a descubrir la gran sorpresa. ${acompanantes === '1' ? 'Te esperamos' : 'Los esperamos'} el 15 de Junio.`,
                'success'
            );
            nombreInput.value = '';
            acompanantesSelect.value = '1';
            document.querySelector('input[name="asistencia"][value="si"]').checked = true;
        } else {
            mostrarMensaje(
                `💙 Gracias por avisar, ${nombre}.<br><br>` +
                `Te extrañaremos, pero te mantendremos al tanto de la sorpresa.`,
                'info'
            );
            nombreInput.value = '';
        }
        
        mensajeDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        setTimeout(() => {
            mensajeDiv.style.display = 'none';
        }, 6000);
        
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje(
            `❌ Hubo un error al guardar tu confirmación.<br><br>` +
            `Por favor, intenta de nuevo o contáctanos por WhatsApp.`,
            'error'
        );
        
        setTimeout(() => {
            mensajeDiv.style.display = 'none';
        }, 5000);
    } finally {
        btnConfirmar.disabled = false;
        btnConfirmar.innerHTML = 'Confirmar asistencia <i class="fas fa-gift"></i>';
    }
}

function mostrarMensaje(texto, tipo) {
    mensajeDiv.style.display = 'block';
    mensajeDiv.innerHTML = texto;
    
    if (tipo === 'success') {
        mensajeDiv.style.background = '#e8f5e9';
        mensajeDiv.style.color = '#2e7d32';
        mensajeDiv.style.border = '1px solid #81c784';
    } else if (tipo === 'error') {
        mensajeDiv.style.background = '#ffebee';
        mensajeDiv.style.color = '#c62828';
        mensajeDiv.style.border = '1px solid #ef9a9a';
    } else {
        mensajeDiv.style.background = '#e3f2fd';
        mensajeDiv.style.color = '#1565c0';
        mensajeDiv.style.border = '1px solid #90caf9';
    }
}

if (btnConfirmar) {
    btnConfirmar.addEventListener('click', enviarConfirmacion);
}

if (nombreInput) {
    nombreInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            enviarConfirmacion();
        }
    });
}
