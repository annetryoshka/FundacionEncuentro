import {Body, Controller, Get, Header, Param, Query, ParseUUIDPipe, Put, Patch} from '@nestjs/common';
import { CarpetaAutorizadaRespuestaDto } from './dto/carpeta-autorizada-respuesta.dto.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UsuarioActual } from '../../common/decorators/usuario-actual.decorator.js';
import type { Usuario } from '../../common/types/usuario.js';
import { ActualizarClasificacionDto } from './dto/actualizar-clasificacion.dto.js';
import { CasosService } from './casos.service.js';
import { AsignacionesService } from './asignaciones.service.js';
import { AsignarTerapeutaDto } from './dto/asignar-terapeuta.dto.js';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ActualizarConstanciaDto } from './dto/actualizar-constancia.dto.js';
import { ListarCarpetasQuery } from './dto/listar-carpetas.query.js';

@ApiTags('Carpetas')
@ApiBearerAuth()
@Controller('carpetas')
export class CarpetasController {
  constructor(
    private readonly casos: CasosService,
    private readonly asignaciones: AsignacionesService,
  ) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  @Roles('administrador', 'terapeuta')
  @ApiOperation({
    summary: 'Listar carpetas',
    description:
      'Lista paginada con búsqueda y filtros por tipo, estado y clasificación. La terapeuta solo ve sus carpetas asignadas.',
  })
  @ApiResponse({ status: 200, description: 'Página de carpetas visibles para el usuario.' })
  @ApiResponse({ status: 400, description: 'Filtros o paginación inválidos.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'El usuario no tiene el rol permitido.' })
  listar(@Query() filtros: ListarCarpetasQuery, @UsuarioActual() usuario: Usuario) {
    return this.casos.listarCarpetas(filtros, usuario);
  }

  //consultar una carpeta con autorización por caso
  @Get(':id')
  @Header('Cache-Control', 'private, no-store')
  @Roles('administrador', 'terapeuta')
  @ApiOperation({
    summary: 'Consultar carpeta autorizada',
    description:
      'Permite consultar una carpeta a administradores y terapeutas asignados al caso.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador UUID de la carpeta',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Carpeta obtenida correctamente.',
    type: CarpetaAutorizadaRespuestaDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Identificador UUID inválido.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado.',
  })
  @ApiResponse({
    status: 403,
    description: 'El usuario no tiene el rol permitido.',
  })
  @ApiResponse({
    status: 404,
    description: 'Carpeta inexistente o no accesible para el usuario.',
  })
  obtener(
    @Param('id', ParseUUIDPipe) id: string,
    @UsuarioActual() usuario: Usuario,
  ) {
    return this.casos.obtenerCarpetaAutorizada(id, usuario);
  }

  @Put(':id/terapeuta')
  @Roles('administrador')
  @ApiOperation({
    summary: 'Asignar o reasignar terapeuta',
    description:
      'Asigna un terapeuta a una carpeta. Si ya tiene uno asignado, permite reemplazarlo. Solo administradores.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador UUID de la carpeta',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Terapeuta asignado correctamente. Devuelve la carpeta actualizada.',
    type: CarpetaAutorizadaRespuestaDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Datos de entrada inválidos.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado.',
  })
  @ApiResponse({
    status: 403,
    description: 'Sin permisos de administrador.',
  })
  @ApiResponse({
    status: 404,
    description: 'Carpeta o terapeuta no encontrado.',
  })
  async asignarTerapeuta(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AsignarTerapeutaDto,
    @UsuarioActual() admin: Usuario,
  ) {
    await this.asignaciones.asignar(id, dto.perfilId, admin.id);

    return this.casos.obtenerCarpetaAutorizada(id, admin);
  }
  @Patch(':id/clasificacion')
  @Roles('administrador', 'terapeuta')
  @ApiOperation({ summary: 'Actualizar clasificación social/privado' })
  @ApiResponse({ status: 200, description: 'Clasificación actualizada.' })
  @ApiResponse({ status: 400, description: 'Clasificación o UUID inválido.' })
  @ApiResponse({ status: 401, description: 'No autenticado.' })
  @ApiResponse({ status: 403, description: 'Rol no permitido.' })
  @ApiResponse({
    status: 404,
    description: 'Carpeta inexistente o no accesible.',
  })
  actualizarClasificacion(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ActualizarClasificacionDto,
    @UsuarioActual() usuario: Usuario,
  ) {
    return this.casos.actualizarClasificacion(id, dto, usuario);
  }
  
  @Get(':id/constancia')
  @Header('Cache-Control', 'private, no-store')
@Roles('administrador', 'terapeuta')
@ApiOperation({ summary: 'Consultar origen y constancia de consentimiento' })
@ApiResponse({ status: 200, description: 'Constancia actual o null si no existe.' })
@ApiResponse({ status: 401, description: 'No autenticado.' })
@ApiResponse({ status: 403, description: 'Rol no permitido.' })
@ApiResponse({ status: 404, description: 'Caso inexistente o no accesible.' })
obtenerConstancia(
  @Param('id', ParseUUIDPipe) id: string,
  @UsuarioActual() usuario: Usuario,
) {
  return this.casos.obtenerConstancia(id, usuario);
}

@Put(':id/constancia')
@Roles('administrador', 'terapeuta')
@ApiOperation({
  summary: 'Guardar origen y constancia de consentimiento',
  description: 'Reemplaza la sección completa; no modifica tipo, clasificación ni correlativo.',
})
@ApiResponse({ status: 200, description: 'Constancia guardada.' })
@ApiResponse({ status: 400, description: 'Datos inválidos o incompatibles con el estado.' })
@ApiResponse({ status: 401, description: 'No autenticado.' })
@ApiResponse({ status: 403, description: 'Rol no permitido.' })
@ApiResponse({ status: 404, description: 'Caso inexistente o no accesible.' })
actualizarConstancia(
  @Param('id', ParseUUIDPipe) id: string,
  @Body() dto: ActualizarConstanciaDto,
  @UsuarioActual() usuario: Usuario,
) {
  return this.casos.actualizarConstancia(id, dto, usuario);
}
}
