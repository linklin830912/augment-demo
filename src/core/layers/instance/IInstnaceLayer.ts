import { LayerProperty, SceneLayerEntity } from "@core/types/scene";
import {
  Appearance,
  BoundingSphere,
  Cartesian3,
  Color,
  ColorGeometryInstanceAttribute,
  ComponentDatatype,
  Geometry,
  GeometryAttribute,
  GeometryInstance,
  PerInstanceColorAppearance,
  Primitive,
  PrimitiveType,
  Transforms,
} from "cesium";
import { InstanceMesh, STANDARD_FRAGMENT_SHADER } from "./shaders";
import { float32ToColor } from "@core/util/color";

// const DEFAULT_COLOR = [1.0, 0.0, 1.0];

export abstract class IInstanceLayer {
  readonly entities: Map<string, SceneLayerEntity>;
  readonly layerProperty: LayerProperty;
  constructor(
    entities: Map<string, SceneLayerEntity>,
    layerProperty: LayerProperty,
  ) {
    this.entities = entities;
    this.layerProperty = layerProperty;
  }

  public async update(): Promise<Primitive> {
    const { vertices, indices, normals } = await this.createMesh();

    const boundingSphere = BoundingSphere.fromVertices(vertices);

    const instances: GeometryInstance[] = [];

    for (const [uid, entity] of this.entities) {
      const object = entity.object;
      const worldPosition = Cartesian3.fromDegrees(
        object.geometry.lon,
        object.geometry.lat,
        object.geometry.height,
      );
      const modelMatrix = Transforms.eastNorthUpToFixedFrame(worldPosition);

      const attributes = {
        position: new GeometryAttribute({
          componentDatatype: ComponentDatatype.DOUBLE,
          componentsPerAttribute: 3,
          values: vertices,
        }),
        color: undefined,
        normal: new GeometryAttribute({
          componentDatatype: ComponentDatatype.FLOAT,
          componentsPerAttribute: 3,
          values: normals,
        }),
        st: undefined,
        bitangent: undefined,
        tangent: undefined,
      };

      const geometry = new Geometry({
        attributes,
        indices,
        primitiveType: PrimitiveType.TRIANGLES,
        boundingSphere,
      });
      if (modelMatrix) {
        const color = object.property.color
          ? float32ToColor(object.property.color)
          : Color.RED;

        const instanceColor = new Color(
          color.red,
          color.green,
          color.blue,
          object.visibility ? 1.0 : 0.0,
        );
        instances.push(
          new GeometryInstance({
            geometry,
            modelMatrix,
            id: uid,
            attributes: {
              color: ColorGeometryInstanceAttribute.fromColor(instanceColor),
            },
          }),
        );
      }
    }

    const appearance = new PerInstanceColorAppearance({
      flat: false,
      translucent: false,
      closed: false,
      faceForward: true,
      fragmentShaderSource: STANDARD_FRAGMENT_SHADER,
    });

    const primitive = new Primitive({
      geometryInstances: instances,
      appearance,
      asynchronous: false,
    });
    return primitive;
  }

  protected async createMesh(): Promise<InstanceMesh> {
    return {
      vertices: new Float32Array(),
      indices: new Uint16Array(),
      normals: new Float32Array(),
    };
  }
}
