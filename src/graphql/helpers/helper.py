import re
from sqlalchemy.inspection import inspect


def convert_camel_case(name):
    pattern = re.compile(r"(?<!^)(?=[A-Z])")
    return pattern.sub("_", name).lower()


def get_only_selected_fields(db_baseclass_name, info):
    db_relations_fields = inspect(db_baseclass_name).relationships.keys()
    column_attrs = {col.key: col for col in inspect(db_baseclass_name).column_attrs}
    selected_fields = []
    for field in info.selected_fields[0].selections:
        if field.name not in db_relations_fields:
            attr_name = convert_camel_case(field.name)
            if attr_name in column_attrs:
                selected_fields.append(column_attrs[attr_name])
    return selected_fields


def get_valid_data(model_data_object, model_class):
    data_dict = {}
    for column in model_class.__table__.columns:
        try:
            data_dict[column.name] = getattr(model_data_object, column.name)
        except AttributeError:
            pass
    return data_dict