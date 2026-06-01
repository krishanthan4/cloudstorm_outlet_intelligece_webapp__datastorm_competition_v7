import pandas as pd
import os

def get_data_path():
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    return os.path.join(base_dir, "data", "gold", "predictions_with_features.parquet")

def get_outlets_data(limit: int = 100, skip: int = 0, province: str = None, distributor: str = None):
    path = get_data_path()
    if not os.path.exists(path):
        return None, "Data not found"
        
    df = pd.read_parquet(path)
    
    if distributor:
        df = df[df['Distributor_ID'] == distributor]
        
    if province:
        prefix = ""
        if province.lower() == "western": prefix = "DIST_W"
        elif province.lower() == "central": prefix = "DIST_C"
        elif province.lower() == "north-western": prefix = "DIST_NW"
        elif province.lower() == "southern": prefix = "DIST_S"
        
        if prefix:
            df = df[df['Distributor_ID'].str.startswith(prefix)]
            
    # Sort by allocation so the UI receives the funded shops first!
    if 'Trade_Spend_Allocation_LKR' in df.columns:
        df = df.sort_values(by='Trade_Spend_Allocation_LKR', ascending=False)
            
    df_slice = df.iloc[skip:skip+limit]
    df_slice = df_slice.where(pd.notnull(df_slice), None)
    return df_slice, len(df)

def get_outlet_by_id(outlet_id: str):
    path = get_data_path()
    if not os.path.exists(path):
        return None
        
    df = pd.read_parquet(path)
    outlet = df[df['Outlet_ID'] == outlet_id]
    
    if outlet.empty:
        return None
        
    outlet = outlet.where(pd.notnull(outlet), None)
    return outlet.iloc[0].to_dict()
