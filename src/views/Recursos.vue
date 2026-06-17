<template>
  <!-- Encabezado -->
  <v-card class="mb-4 elevation-3">
    <v-card-title class="bg-sigevit-green text-white">
      <v-icon left>mdi-folder-multiple-outline</v-icon>
      Recursos para la Gestión de Casos
    </v-card-title>
    <v-card-text class="pa-4">
      En esta sección encontrarás documentos útiles, plantillas, formularios y guías de apoyo para facilitar el trabajo
      en la gestión de casos.
    </v-card-text>
  </v-card>

  <!-- Documentos disponibles -->
  <v-card class="elevation-2">
    <v-card-title class="bg-warning d-flex justify-space-between align-center text-black">
      <div class="d-flex align-center">
        <v-icon class="mr-2">mdi-file-document-multiple-outline</v-icon>
        <span class="font-weight-bold">Documentos Disponibles</span>
      </div>
    </v-card-title>
    <v-card-text class="pa-4">
      <v-row>
        <v-col md="2" v-for="(recurso, index) in recursos" :key="index">
          <v-card tag="a" target="_blank" download :href="recurso.url" height="170"
            class="d-flex justify-center align-center">
            <v-card-text>
              <v-icon size="70" :color="iconColor(recurso.tipo)">
                {{ iconName(recurso.tipo) }}
              </v-icon>
              <br>
              <span class="font-weight-medium text-uppercase">
                {{ limpiarNombre(recurso.nombre) }}
              </span>

            </v-card-text>
          </v-card>
          <!-- <v-btn :href="recurso.url" icon target="_blank" download :title="`Descargar ${recurso.tipo.toUpperCase()}`">
            <v-icon :color="iconColor(recurso.tipo)">
              {{ iconName(recurso.tipo) }}
            </v-icon>
          </v-btn> -->
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'Recursos',
  data() {
    return {
      recursos: [
        { nombre: 'CONSENTIMIENTO INFORMADO.docx', url: '/src/assets/Formularios y Recursos/CONSENTIMIENTO INFORMADO.docx', tipo: 'docx' },
        { nombre: 'CONSENTIMIENTO INFORMADO.pdf', url: '/src/assets/Formularios y Recursos/CONSENTIMIENTO INFORMADO.pdf', tipo: 'pdf' },
        { nombre: 'EVALUACION DE NECESIDADES.docx', url: '/src/assets/Formularios y Recursos/EVALUACION DE NECESIDADES.docx', tipo: 'docx' },
        { nombre: 'EVALUACION DEL SOBREVIVIENTE.docx', url: '/src/assets/Formularios y Recursos/EVALUACION DEL SOBREVIVIENTE.docx', tipo: 'docx' },
        { nombre: 'FORMULARIO ENTREVISTA INICIAL.docx', url: '/src/assets/Formularios y Recursos/FORMULARIO ENTREVISTA INICIAL.docx', tipo: 'docx' },
        { nombre: 'FORMULARIO ENTREVISTA INICIAL.pdf', url: '/src/assets/Formularios y Recursos/FORMULARIO ENTREVISTA INICIAL.pdf', tipo: 'pdf' },
        { nombre: 'FORMULARIO DE ESTUDIO DOMICILIARIO.docx', url: '/src/assets/Formularios y Recursos/FORMULARIO DE ESTUDIO DOMICILIARIO.docx', tipo: 'docx' },
        { nombre: 'INFORME DE SEGUIMIENTO.docx', url: '/src/assets/Formularios y Recursos/INFORME DE SEGUIMIENTO.docx', tipo: 'docx' },
        { nombre: 'PLAN DE TRATAMIENTO CASOS DE EXPLOTACIÓN SEXUAL COMERCIAL DE NNA.docx', url: '/src/assets/Formularios y Recursos/PLAN DE TRATAMIENTO CASOS DE EXPLOTACIÓN SEXUAL COMERCIAL DE NNA.docx', tipo: 'docx' }
      ]
    };
  },
  methods: {
    iconColor(tipo) {
      return tipo === 'pdf' ? 'red' : 'blue';
    },
    iconName(tipo) {
      return tipo === 'pdf' ? 'mdi-file-pdf-box' : 'mdi-file-word-box';
    },
    limpiarNombre(nombre) {
      return nombre.replace(/\.(docx|pdf)$/i, '').replace(/%20/g, ' ');
    }
  }
};
</script>

<style scoped>
.recursos-container {
  margin-left: 280px;
  /* Alineado con el layout del sistema */
  padding: 24px;
}

.bg-sigevit-green {
  background-color: #0f3c4b !important;
}
</style>